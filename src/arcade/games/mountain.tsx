// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* ⛰️ Ma-Ma-Mountain! (Song Hub, Grade 5–6): hard-to-say New Horizon 5–6 words in a summer funk-dub party song.
   The big idea is "clap the beats": katakana adds extra sounds (マ・ウ・ン・テ・ン = 5), English has fewer beats (MOUN-tn = 👏👏).
   Each hard word is stuttered first (veg, veg, vegetable!), then said whole while kids clap its real beats.
   1) Party karaoke (ACE-Step 1.5, scripts/colab/songs/mountain.json → public/mountain/song.mp3 + json) with a clap card
      (English beats as boxes + clap dots, the katakana trap crossed out with its sound count).
   2) Word Gym: tap a word, hear it, clap it slowly, see the tip for the hard part.
   3) Games: Clap Count (how many beats?), Katakana Trap (English way or katakana way?), Speed Twister (30-second race). */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { CSS } from './dubphonics';
import { useSong, SongLoading, loadSong, useLyricDelay, KaraokeTools } from '../lib/songload';

const BIG_C = '#f77f00', CLAP_C = '#06d6a0', KANA_C = '#e63946';
/* each word: English beats (big one first-class), katakana sounds (mora) with romaji, emoji, the hard-part tip */
export const WORDS: Record<string, { beats: string[]; big: number; kana: string[]; kr: string[]; e: string; tip: string; ja: string }> = {
  mountain: { beats: ['MOUN', 'tn'], big: 0, kana: ['マ', 'ウ', 'ン', 'テ', 'ン'], kr: ['ma', 'u', 'n', 'te', 'n'], e: '⛰️', tip: 'Soft “tn” at the end — no テン!', ja: '最後は「テン」じゃなく、軽く「tn」' },
  vegetable: { beats: ['VEJ', 'tuh', 'bl'], big: 0, kana: ['ベ', 'ジ', 'タ', 'ブ', 'ル'], kr: ['be', 'ji', 'ta', 'bu', 'ru'], e: '🥦', tip: 'Only 3 beats: VEJ-tuh-bl. The “e” after g sleeps.', ja: 've-ge-ta-ble の4つじゃなく、3拍！' },
  chocolate: { beats: ['CHOK', 'lit'], big: 0, kana: ['チョ', 'コ', 'レー', 'ト'], kr: ['cho', 'ko', 'ree', 'to'], e: '🍫', tip: 'Only 2 beats: CHOK-lit!', ja: 'チョコレートは5音、英語は2拍！' },
  strawberry: { beats: ['STRAW', 'ber', 'ry'], big: 0, kana: ['ス', 'ト', 'ロ', 'ベ', 'リー'], kr: ['su', 'to', 'ro', 'be', 'rii'], e: '🍓', tip: '“str” is one beat — no vowels between s, t, r!', ja: 's-t-r の間に「ウ・オ」を入れない' },
  Wednesday: { beats: ['WENZ', 'day'], big: 0, kana: ['ウェ', 'ン', 'ズ', 'デー'], kr: ['we', 'n', 'zu', 'dee'], e: '📅', tip: 'The first “d” is sleeping: WENZ-day.', ja: '最初の d は読まない！' },
  February: { beats: ['FEB', 'roo', 'air', 'y'], big: 0, kana: ['フェ', 'ブ', 'ラ', 'リー'], kr: ['fe', 'bu', 'ra', 'rii'], e: '❄️', tip: 'Top teeth on your lip for F!', ja: 'F は上の歯を下くちびるに' },
  favorite: { beats: ['FAY', 'vrit'], big: 0, kana: ['フェ', 'イ', 'バ', 'リッ', 'ト'], kr: ['fe', 'i', 'ba', 'ri', 'tto'], e: '💖', tip: 'V buzzes on your lip — not B!', ja: 'V はくちびるをブルブル' },
  library: { beats: ['LIE', 'brair', 'y'], big: 0, kana: ['ラ', 'イ', 'ブ', 'ラ', 'リー'], kr: ['ra', 'i', 'bu', 'ra', 'rii'], e: '📚', tip: 'L first (tongue up), then R (tongue back)!', ja: '最初は L（舌を上に）、次は R' },
  restaurant: { beats: ['RES', 'trant'], big: 0, kana: ['レ', 'ス', 'ト', 'ラ', 'ン'], kr: ['re', 'su', 'to', 'ra', 'n'], e: '🍽️', tip: 'Only 2 beats: RES-trant!', ja: 'レストランは5音、英語は2拍！' },
  world: { beats: ['WURLD'], big: 0, kana: ['ワ', 'ー', 'ル', 'ド'], kr: ['wa', 'a', 'ru', 'do'], e: '🌏', tip: 'ONE beat! Lips round, tongue curls back.', ja: '1拍！ くちびるを丸めて舌を引く' },
  girl: { beats: ['GURL'], big: 0, kana: ['ガ', 'ー', 'ル'], kr: ['ga', 'a', 'ru'], e: '👧', tip: 'ONE beat! Not ガール.', ja: '1拍！' },
};
/* stutters sung before a word → the word */
const STUTTER: Record<string, string> = { ma: 'mountain', mama: 'mountain', moun: 'mountain', tain: 'mountain', veg: 'vegetable', choc: 'chocolate', straw: 'strawberry' };

type Sec = { part: string; lines: string[] };
const CH = ['Ma, ma, mama, mama, mountain!', 'Ma, ma, mama, mama, mountain!', 'Up, up, up to the top of the mountain,', 'Say it with me — mountain!'];
/* must match the lyrics in scripts/colab/songs/mountain.json (without the [section] tags) */
export const LYRICS: Sec[] = [
  { part: 'Intro', lines: ['Okay… open your mouth… warm it up…', 'Hey! Ma, ma, ma…'] },
  { part: 'Chorus', lines: CH },
  { part: 'Yummy words', lines: ['Veg, veg, vegetable — one, two, three!', 'Choc, choc, chocolate — just for me!', 'Straw, straw, strawberry — sweet, sweet, sweet!', 'Yummy words on a yummy beat!'] },
  { part: 'Chorus', lines: CH },
  { part: 'Days and months', lines: ['Wednesday, Wednesday — shh, sleepy d!', 'February, February — snow on the tree!', "Favorite, favorite, what's your favorite?", 'My favorite is the mountain!'] },
  { part: 'Rap', lines: ['Library, February, strawberry — very, very!', "Restaurant, restaurant, let's go eat!", 'World, world, girl, girl, twirl to the beat!', 'Tongue goes up, lips go round,', 'Say it right — feel that sound!'] },
  { part: 'Slow… FAST!', lines: ['Slow… moun… tain…', 'FAST! Mountain, mountain, mountain, mountain!'] },
  { part: 'Chorus', lines: CH },
  { part: 'Outro', lines: ['Ma, ma, mama… mountain!'] },
];
/* what take 1 (seed 7) sings, with pinned line starts: a short chorus, dub stutters "Ma-ma-ma-ma-ma-mountain!" (Renjith heard "ma", 18 Dec), the favorite line twice,
   "girl, girl, girl…" in the rap, a "la, la… mountain" after FAST!, and three "up, up, up" endings (no sung outro) */
const UP = 'Up, up, up to the top of the mountain,', SAY = 'Say it with me — mountain!', STUT = 'Ma-ma-ma-ma-ma-mountain!';
const SUNG_1: Sec[] = [
  { part: 'Intro', lines: ['Okay… open your mouth… warm it up…', 'Hey! Ma, ma, ma, mama, mama, mountain!'] },
  { part: 'Chorus', lines: ['Ma, ma, mama, mountain!', UP, SAY, STUT, UP, SAY] },
  { part: 'Yummy words', lines: ['Veg, veg, vegetable — one, two, three!', 'Choc, choc, chocolate — just for me!', 'Straw, straw, strawberry — sweet, sweet!', 'Yummy words on a yummy beat!'] },
  { part: 'Chorus', lines: [STUT, STUT, UP, SAY] },
  { part: 'Days and months', lines: ['Wednesday, Wednesday — shh, sleepy d!', 'February, February — snow on the tree!', "Favorite, favorite, what's your favorite?", "Favorite, favorite, what's your favorite?", 'My favorite is the mountain!'] },
  { part: 'Rap', lines: ['Library, February, strawberry — very, very!', "Restaurant, restaurant, let's go eat!", 'World, world, girl, girl, girl, girl, girl — twirl to the beat!', 'Tongue goes up, lips go round,', 'Say it right — feel that sound!', 'Feel that sound!'] },
  { part: 'Slow… FAST!', lines: ['Slow… moun… tain…', 'FAST! Mountain, mountain, mountain, mountain!', 'La, la, la, la, la, la — mountain!'] },
  { part: 'Chorus', lines: [UP, SAY, UP, SAY, UP, SAY] },
];
const AT_1 = [0.43, 3.84, 14, 18.3, 20.46, 22.12, 27.3, 29.16, 31.78, 36.12, 40.24, 43.3, 44.9, 48.98, 53.7, 56.24, 60.6, 62.42, 64.9, 66.92, 71.44, 73.46, 75.88, 78.4, 83.3, 85.66, 87.72, 89.24, 92.48, 96.3, 100.04, 102.46, 105.04, 111.82, 113.76, 120.72];
export const SONGS: { id: string; name: string; src: string; words: string; sung: Sec[]; at?: number[] }[] = [
  { id: '1', name: 'Song', src: '/mountain/song.mp3', words: '/mountain/song.json', sung: SUNG_1, at: AT_1 },
];
const linesOf = (sung: Sec[]) => sung.flatMap(sec => sec.lines.map(l => ({ l, part: sec.part })));

const norm = (w: string) => w.toLowerCase().replace(/[^a-z']/g, '');
/** the hard word a lyric piece is about */
export function wordOf(piece: string): string | null {
  const n = norm(piece);
  if (STUTTER[n]) return STUTTER[n];
  if (/^m+mountain$/.test(n) || /^(ma)+mountain$/.test(n)) return 'mountain';
  for (const k of Object.keys(WORDS)) if (k.toLowerCase() === n || k.toLowerCase() + 's' === n) return k;
  return null;
}
/** the first hard word in a line */
export function wordOfLine(line: string): string | null {
  for (const p of line.split(/[\s,—…!?.]+/)) { const w = wordOf(p); if (w) return w; }
  return null;
}
export function actionOf(line: string): string | null {
  const l = line.toLowerCase();
  if (/^slow/.test(l)) return '🐢 Slow motion…';
  if (/^fast!/.test(l)) return '🚀 FAST!';
  if (/up, up, up/.test(l)) return '🧗 Climb, climb!';
  if (/say it with me/.test(l)) return '📣 Shout it!';
  if (/yummy/.test(l)) return '😋 Rub your tummy!';
  if (/tongue goes up/.test(l)) return '👅 Tongue up · 👄 lips round';
  if (/say it right|feel that sound/.test(l)) return '👂 Feel that sound!';
  if (/twirl/.test(l)) return '💃 Twirl!';
  if (/warm it up/.test(l)) return '🤸 Warm up your mouth!';
  const w = wordOfLine(line);
  if (w === 'mountain' && /ma, ma|^ma-ma|^m-m|^la, la/.test(l)) return '⛰️ Make a mountain!';
  if (w) return `👏 Clap ${WORDS[w].beats.length}!`;
  return null;
}
type Tok = { w: string; line: number; s: number };
export function buildToks(words: { w: string; s: number }[] | null, sung: Sec[] = SONGS[0].sung, at?: number[]) {
  const toks: Tok[] = []; let li = 0;
  sung.forEach(sec => sec.lines.forEach(l => { l.split(' ').filter(w => w && w !== '—').forEach(w => toks.push({ w, line: li, s: -1 })); li++; }));
  if (at) {
    for (let i = 0; i < li; i++) {
      const a = at[i], b = i + 1 < li ? at[i + 1] : a + 4, lt = toks.filter(t => t.line === i);
      let k = 0;
      for (const sw of words || []) {
        if (sw.s < a - .25 || sw.s >= b - .1) continue;
        const n = norm(sw.w); if (!n) continue;
        for (let j = k; j < Math.min(lt.length, k + 3); j++) if (norm(lt[j].w) === n) { lt[j].s = Math.max(a, sw.s); k = j + 1; break; }
      }
      const step = Math.min(.5, (b - a - .2) / lt.length);
      lt.forEach((t, j) => { if (t.s < 0) t.s = j === 0 ? a : Math.max(lt[j - 1].s, a) + step; });
      for (let j = 1; j < lt.length; j++) if (lt[j].s < lt[j - 1].s) lt[j].s = lt[j - 1].s;
    }
  } else if (words) {
    let k = 0;
    for (const sw of words) { const n = norm(sw.w); if (!n) continue; for (let j = k; j < Math.min(toks.length, k + 5); j++) if (norm(toks[j].w) === n) { toks[j].s = sw.s; k = j + 1; break; } }
    for (let i = toks.length - 2; i >= 0; i--) if (toks[i].s < 0) toks[i].s = toks[i + 1].s;
    for (let i = 1; i < toks.length; i++) if (toks[i].s < 0 || toks[i].s < toks[i - 1].s) toks[i].s = toks[i - 1].s;
  }
  const lineStart: number[] = []; toks.forEach(t => { if (lineStart[t.line] == null && t.s >= 0) lineStart[t.line] = t.s; });
  return { toks, lineStart };
}

/* the clap card: English beats as boxes with clap dots that light up in turn, the katakana trap crossed out */
export function ClapCard({ word, t, big = false }: { word: string | null; t: number; big?: boolean }) {
  if (!word) return (
    <div className="mt-card is-empty"><div className="mt-peak">⛰️</div><b>Clap the beats!</b><span>マウンテン = 5 · <b style={{ color: CLAP_C }}>mountain = 👏👏</b></span></div>
  );
  const W = WORDS[word], n = W.beats.length, on = Math.floor(t * 2.4) % (n + 1);
  return (
    <div className={'mt-card' + (big ? ' is-big' : '')} key={word}>
      <div className="mt-emoji">{W.e}</div>
      <div className="mt-beats">{W.beats.map((b, i) => <span key={i} className={'mt-beat' + (i === W.big ? ' is-big' : '') + (i === on ? ' is-on' : '')}>{b}</span>)}</div>
      <div className="mt-claps">✅ {W.beats.map((_, i) => <i key={i} className={i === on ? 'is-on' : ''}>👏</i>)} <b>{n}</b></div>
      <div className="mt-kana">❌ <s>{W.kana.join('・')}</s> <b>{W.kana.length}</b></div>
    </div>
  );
}
function useTicker(on = true) {
  const [t, setT] = useState(0);
  useEffect(() => { if (!on) return; let raf = 0; const s = performance.now(); const f = (n: number) => { setT((n - s) / 1000); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [on]);
  return t;
}
export function ClapBrief() {
  return (
    <div className="bb-brief">
      <div>👏 English words have <b>beats</b>. Katakana adds extra sounds!<small>マ・ウ・ン・テ・ン = 5 sounds · <b>mountain</b> = MOUN-tn = 👏👏</small></div>
      <div>🔁 In the song, every hard word is <b>stuttered</b> first — <b>veg, veg, vegetable!</b> — then you <b>clap its beats</b>.</div>
      <div className="bb-tip">❌ ベ・ジ・タ・ブ・ル (5) → ✅ <b style={{ color: BIG_C }}>VEJ</b>-tuh-bl (👏👏👏)</div>
      <div className="bb-tip" style={{ background: '#e3fbf3' }}>💃 Moves: ⛰️ make a mountain · 🧗 climb · 👏 clap the beats · 🐢 slow motion · 🚀 FAST!</div>
      <div className="dp-ja">カタカナは音が多すぎる！ 英語の拍（はく）を手でたたこう</div>
    </div>
  );
}

/* ---------- 1) Karaoke ---------- */
function Karaoke({ onNext }: { onNext: () => void }) {
  const audio = useRef<HTMLAudioElement | null>(null), lyric = useLyricDelay();
  const song = SONGS[0], ALL_LINES = useMemo(() => linesOf(song.sung), []);
  const [words, setWords] = useState<any[] | null>(null), [ok, setOk] = useState(true), [playing, setPlaying] = useState(false), [t, setT] = useState(0);
  const tick = useTicker(), sl = useSong(song.src);
  useEffect(() => { if (sl.url) loadSong(song.src); }, [sl.url]);
  useEffect(() => { fetch(song.words).then(r => r.ok ? r.json() : null).then(setWords).catch(() => setWords(null)); }, []);
  useEffect(() => { let raf = 0; const f = () => { if (audio.current) setT(Math.max(0, audio.current.currentTime - lyric.ref.current)); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []);
  useEffect(() => () => { audio.current?.pause(); }, []);
  const { toks, lineStart } = useMemo(() => buildToks(words, song.sung, song.at), [words]);
  let cur = -1; lineStart.forEach((s, i) => { if (s != null && t >= s - .05) cur = i; });
  if (!playing && t === 0) cur = -1;
  const show = Math.max(0, cur), sec = ALL_LINES[show];
  // the card shows the last hard word sung so far
  let word: string | null = null;
  for (const x of toks) { if (x.line > cur || x.s > t) break; const w = wordOf(x.w); if (w) word = w; }
  if (!playing) word = null;
  const act = playing && cur >= 0 ? actionOf(sec.l) : null;
  const slow = act === '🐢 Slow motion…', fast = act === '🚀 FAST!';
  const dur = audio.current && isFinite(audio.current.duration) ? audio.current.duration : 0;
  const seek = (x: number) => { const a = audio.current; if (!a) return; a.currentTime = Math.max(0, Math.min(dur || 0, x)); setT(a.currentTime); };
  const fmt = (x: number) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
  const toggle = () => { const a = audio.current; if (!a || !sl.url) return; if (a.paused) a.play().then(() => { setPlaying(true); setOk(true); }).catch(() => setOk(false)); else { a.pause(); setPlaying(false); } };
  const Line = ({ i, big }: { i: number; big: boolean }) => (
    <div className={'dp-line' + (big ? ' is-now' : '')} onClick={() => lineStart[i] != null && seek(lineStart[i] - .1)} title="Tap to sing this line">
      {toks.filter(x => x.line === i).map((x, j) => {
        const sung = big && playing && x.s >= 0 && t >= x.s, hard = wordOf(x.w);
        return <span key={j} className={'dp-w' + (sung ? ' is-sung' : '') + (hard ? ' mt-whard' : '')}>{x.w}</span>;
      })}
    </div>
  );
  return (
    <div className={'dp-stage mt-stage' + (slow ? ' is-slow' : '') + (fast ? ' is-fast' : '')}>
      {!sl.url && <SongLoading pct={sl.pct} failed={sl.failed} retry={sl.retry} icon="⛰️" />}
      <audio ref={audio} src={sl.url || undefined} key={song.src} preload="auto" onLoadedMetadata={() => { setT(0); setOk(true); }} onEnded={() => { setPlaying(false); setT(0); }} onError={() => setOk(false)} />
      <div className="dp-top">
        <span className="dp-part">{cur < 0 ? '⛰️ Ma-Ma-Mountain!' : sec.part}</span>
        <div className="dp-legend"><span style={{ background: CLAP_C }}>👏 = one beat</span><span style={{ background: KANA_C }}>❌ katakana = too many</span></div>
      </div>
      <div className="dp-body">
        <div className="dp-mouth is-on"><ClapCard word={word} t={tick} /></div>
        <div className="dp-lyrics">
          {cur < 0 && !playing ? <ClapBrief /> : <>
            {act && <div className="rd-act" key={act + cur}>{act}</div>}
            {show > 0 && <Line i={show - 1} big={false} />}
            <Line i={show} big={true} />
            {show + 1 < ALL_LINES.length && <Line i={show + 1} big={false} />}
          </>}
        </div>
      </div>
      <div className="dp-controls">
        <button className={'dp-play' + (playing ? ' is-on' : '')} onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? '❚❚' : '▶'}</button>
        <button className="dp-round" onClick={() => seek(t - 5)} aria-label="Back 5 seconds">⏪<small>5s</small></button>
        <button className="dp-round" onClick={() => seek(lineStart[Math.max(0, cur)] ?? 0)} aria-label="Line again">🔁<small>line</small></button>
        <input className="dp-seek" type="range" min={0} max={dur || 1} step={0.1} value={Math.min(t, dur || 1)} onChange={e => seek(+e.target.value)}
          style={{ ['--p' as any]: `${dur ? (t / dur) * 100 : 0}%` }} aria-label="Song position" />
        <span className="dp-clock">{fmt(t)} / {fmt(dur)}</span>
        <KaraokeTools audio={audio} lyric={lyric} />
        <button className="dp-next" onClick={() => { audio.current?.pause(); setPlaying(false); onNext(); }}>🏋️ Word Gym →</button>
      </div>
      {!ok && sl.url && <p style={{ textAlign: 'center', color: '#fff', opacity: .8 }}>Tap ▶ to play the song.</p>}
      {fast && <div className="mt-fast">🚀</div>}
    </div>
  );
}

/* ---------- 2) Word Gym ---------- */
function WordGym({ onNext }: { onNext: () => void }) {
  const [w, setW] = useState('mountain'), [clap, setClap] = useState(-1), t = useTicker();
  const W = WORDS[w], timers = useRef<any[]>([]);
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; setClap(-1); };
  useEffect(() => stop, []);
  const slowClap = () => {
    stop();
    W.beats.forEach((_, i) => timers.current.push(setTimeout(() => { setClap(i); sfx.pop(); }, 300 + i * 700)));
    timers.current.push(setTimeout(() => { setClap(-1); say(w); }, 300 + W.beats.length * 700 + 200));
  };
  return (
    <div className="dp-lab">
      <ClapBrief />
      <div className="dp-labcard" style={{ background: '#fff6ea', borderColor: BIG_C }}>
        <ClapCard word={w} t={t} big />
        <div className="dp-how">
          <h3 style={{ color: BIG_C }}>{W.e} {w}</h3>
          <div className="mt-gymbeats">{W.beats.map((b, i) => <span key={i} className={'mt-beat' + (i === W.big ? ' is-big' : '') + (i === clap ? ' is-on' : '')}>{b}</span>)}</div>
          <p>💡 {W.tip}</p>
          <p className="dp-ja">{W.ja}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="dp-pill" onClick={() => say(w)}>🔊 Hear it</button>
            <button className="dp-pill" onClick={slowClap}>🐢 Slow clap</button>
          </div>
        </div>
      </div>
      <div className="ss-pairs">{Object.keys(WORDS).map(x => <div key={x} className="ss-pair"><button style={{ ['--c' as any]: x === w ? BIG_C : '#cfd4e0' }} onClick={() => { stop(); setW(x); say(x); }}>{WORDS[x].e} {x}</button></div>)}</div>
      <div style={{ textAlign: 'center', marginTop: 16 }}><button className="dp-go" onClick={onNext}><span>🎮</span> Play: Clap Count <span>→</span></button></div>
    </div>
  );
}

/* ---------- 3) Games ---------- */
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - .5);
const KEYS = Object.keys(WORDS);
function Done({ score, n, title, again, ctx, good }: any) {
  const win = score >= (good ?? n - 1);
  useEffect(() => { if (win) sfx.win(); }, []);
  return (
    <div className="dp-done">
      <div style={{ fontSize: 60 }}>{win ? '⛰️🏆' : '👏'}</div>
      <h2>{score} / {n}</h2><p>{win ? 'Top of the mountain! Your mouth is a tongue-twister champion!' : 'Nice climb! Play again and reach the top!'}</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <button className="dp-pill" onClick={again}>🔁 Again</button>
        <button className="dp-pill" onClick={() => ctx.finish(score, n, { title })}>✅ Finish</button>
      </div>
    </div>
  );
}
/* how many beats? */
function ClapCount({ ctx }: { ctx: GameCtx }) {
  const N = 8;
  const [items, setItems] = useState(() => shuffle(KEYS).slice(0, N)), [i, setI] = useState(0), [score, setScore] = useState(0), [pick, setPick] = useState<number | null>(null);
  const t = useTicker(), w = items[i];
  useEffect(() => { if (w) { setPick(null); setTimeout(() => say(w), 300); } }, [i, items]);
  if (!w) return <Done score={score} n={N} title="Clap Count" ctx={ctx} again={() => { setItems(shuffle(KEYS).slice(0, N)); setI(0); setScore(0); }} />;
  const W = WORDS[w], ans = W.beats.length;
  const choose = (k: number) => { if (pick != null) return; setPick(k); const ok = k === ans; ctx.record(w, ok); if (ok) { setScore(s => s + 1); sfx.good(); } else sfx.bad(); };
  return (
    <div className="dp-game">
      <div className="dp-count">{i + 1} / {N} · ⭐ {score}</div>
      <div style={{ fontSize: 76 }}>{W.e}</div>
      <h2 style={{ margin: 0 }}>{w}</h2>
      <p className="ss-sub">👏 How many <b>beats</b> does it have in English?</p>
      <div className="bb-tapline">{[1, 2, 3, 4].map(k => (
        <button key={k} className={'bb-tap' + (pick === k ? (k === ans ? ' is-ans' : ' is-bad') : pick != null && k === ans ? ' is-ans' : '')} onClick={() => choose(k)}>{'👏'.repeat(k)}</button>
      ))}</div>
      <button className="dp-listen" onClick={() => say(w)}>🔊 Listen again</button>
      {pick != null && <><ClapCard word={w} t={t} /><div className="dp-reveal" style={{ color: pick === ans ? '#2b9348' : KANA_C }}>{pick === ans ? '👏 Perfect clap!' : `${W.beats.join('-')} = ${ans} beat${ans > 1 ? 's' : ''}`}</div>
        <button className="dp-go" onClick={() => setI(n => n + 1)}><span>➡️</span> Next</button></>}
    </div>
  );
}
/* English way or katakana way? */
function KanaTrap({ ctx }: { ctx: GameCtx }) {
  const N = 8;
  const [items, setItems] = useState(() => shuffle(KEYS).slice(0, N).map(w => ({ w, engFirst: Math.random() < .5 }))), [i, setI] = useState(0), [score, setScore] = useState(0), [pick, setPick] = useState<boolean | null>(null);
  const it = items[i];
  useEffect(() => { setPick(null); }, [i, items]);
  if (!it) return <Done score={score} n={N} title="Katakana Trap" ctx={ctx} again={() => { setItems(shuffle(KEYS).slice(0, N).map(w => ({ w, engFirst: Math.random() < .5 }))); setI(0); setScore(0); }} />;
  const W = WORDS[it.w];
  const eng = <span className="mt-opt"><b>{W.beats.map((b, k) => <span key={k} className={k === W.big ? 'mt-big' : ''}>{b}</span>).reduce((a: any, x: any, k) => k ? [...a, '-', x] : [x], [])}</b><small>{'👏'.repeat(W.beats.length)}</small></span>;
  const kana = <span className="mt-opt"><b>{W.kr.join('-').toUpperCase()}</b><small>{'👏'.repeat(W.kr.length)}</small></span>;
  const choose = (isEng: boolean) => { if (pick != null) return; setPick(isEng); ctx.record(it.w, isEng); if (isEng) { setScore(s => s + 1); sfx.good(); say(it.w); } else sfx.bad(); };
  const opts = it.engFirst ? [true, false] : [false, true];
  return (
    <div className="dp-game">
      <div className="dp-count">{i + 1} / {N} · ⭐ {score}</div>
      <div style={{ fontSize: 76 }}>{W.e}</div>
      <p className="ss-sub">🪤 Which one is the <b>English way</b>? Don't fall into the katakana trap!</p>
      <div className="mt-opts">{opts.map(isEng => (
        <button key={String(isEng)} className={'bb-tap' + (pick != null && isEng ? ' is-ans' : '') + (pick === false && !isEng ? ' is-bad' : '')} onClick={() => choose(isEng)}>{isEng ? eng : kana}</button>
      ))}</div>
      {pick != null && <><div className="dp-reveal" style={{ color: pick ? '#2b9348' : KANA_C }}>{pick ? `✅ ${it.w}: ${W.beats.length} beat${W.beats.length > 1 ? 's' : ''}!` : `🪤 Trap! That's ${W.kana.join('')} (${W.kana.length} sounds).`}</div>
        <p>💡 {W.tip}</p>
        <button className="dp-go" onClick={() => setI(n => n + 1)}><span>➡️</span> Next</button></>}
    </div>
  );
}
/* 30-second race: hear a word, tap its picture */
function SpeedTwister({ ctx }: { ctx: GameCtx }) {
  const TIME = 30;
  const [state, setState] = useState<'ready' | 'go' | 'done'>('ready'), [left, setLeft] = useState(TIME), [score, setScore] = useState(0), [tries, setTries] = useState(0);
  const [q, setQ] = useState(() => ({ w: KEYS[0], opts: KEYS.slice(0, 4) })), [flash, setFlash] = useState<string | null>(null);
  const next = () => { const w = KEYS[Math.floor(Math.random() * KEYS.length)]; const opts = shuffle([w, ...shuffle(KEYS.filter(k => k !== w)).slice(0, 3)]); setQ({ w, opts }); setTimeout(() => say(w), 150); };
  useEffect(() => { if (state !== 'go') return; const id = setInterval(() => setLeft(l => { if (l <= 1) { clearInterval(id); setState('done'); stopSpeech(); return 0; } return l - 1; }), 1000); return () => clearInterval(id); }, [state]);
  const start = () => { setScore(0); setTries(0); setLeft(TIME); setState('go'); next(); };
  const tap = (k: string) => { const ok = k === q.w; ctx.record(q.w, ok); setTries(n => n + 1); setFlash(ok ? 'good' : 'bad'); setTimeout(() => setFlash(null), 250); if (ok) { setScore(s => s + 1); sfx.good(); } else sfx.bad(); next(); };
  if (state === 'done') return <Done score={score} n={Math.max(score, tries)} good={Math.max(6, tries - 1)} title="Speed Twister" ctx={ctx} again={start} />;
  if (state === 'ready') return (
    <div className="dp-game">
      <div style={{ fontSize: 76 }}>🌀⏱️</div>
      <h2 style={{ margin: 0 }}>Speed Twister</h2>
      <p className="ss-sub">Listen and tap the right picture — as many as you can in <b>{TIME} seconds</b>! Say each word with the speaker.</p>
      <button className="dp-go" onClick={start}><span>🚀</span> Start!</button>
    </div>
  );
  return (
    <div className={'dp-game' + (flash ? ' mt-flash-' + flash : '')}>
      <div className="dp-count">⏱️ {left}s · ⭐ {score}</div>
      <div className="mt-timer"><i style={{ width: `${(left / TIME) * 100}%` }} /></div>
      <button className="dp-listen" onClick={() => say(q.w)}>🔊 Listen again</button>
      <div className="mt-grid">{q.opts.map(k => <button key={k} className="bb-tap mt-pic" onClick={() => tap(k)}><span>{WORDS[k].e}</span><small>{k}</small></button>)}</div>
    </div>
  );
}
function Games({ ctx }: { ctx: GameCtx }) {
  const [mode, setMode] = useState<'count' | 'trap' | 'speed'>('count'), [run, setRun] = useState(0);
  const tb = (m: typeof mode, l: string, c: string) => <button className={'dp-tab' + (mode === m ? ' is-on' : '')} style={{ ['--c' as any]: c }} onClick={() => { stopSpeech(); setMode(m); setRun(r => r + 1); }}>{l}</button>;
  return (
    <div>
      <div className="dp-tabs">{tb('count', '👏 Clap Count', CLAP_C)}{tb('trap', '🪤 Katakana Trap', KANA_C)}{tb('speed', '🌀 Speed Twister', BIG_C)}</div>
      {mode === 'count' ? <ClapCount key={'c' + run} ctx={ctx} /> : mode === 'trap' ? <KanaTrap key={'t' + run} ctx={ctx} /> : <SpeedTwister key={'s' + run} ctx={ctx} />}
    </div>
  );
}

export function Mountain({ ctx }: { ctx: GameCtx }) {
  const [stage, setStage] = useState<'song' | 'lab' | 'game'>('song'), [big, setBig] = useState(false), root = useRef<HTMLDivElement | null>(null);
  useEffect(() => { const f = () => { if (!document.fullscreenElement) setBig(false); }; document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  const toggleBig = () => { const el = root.current; if (!big) { setBig(true); el?.requestFullscreen?.().catch(() => {}); } else { setBig(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } };
  const tab = (s: typeof stage, l: string) => <button className={'dp-stab' + (stage === s ? ' is-on' : '')} onClick={() => { stopSpeech(); setStage(s); }}>{l}</button>;
  return (
    <div ref={root} className={'dp' + (big ? ' is-big' : '')} style={{ padding: 8 }}>
      <div className="dp-stabs">{tab('song', '🎵 1 Party Song')}{tab('lab', '🏋️ 2 Word Gym')}{tab('game', '🎮 3 Games')}
        <button className="dp-stab dp-bigbtn" onClick={toggleBig}>{big ? '✕ Normal size' : '📺 Big screen'}</button></div>
      {stage === 'song' && <Karaoke onNext={() => setStage('lab')} />}
      {stage === 'lab' && <WordGym onNext={() => setStage('game')} />}
      {stage === 'game' && <Games ctx={ctx} />}
      <style>{CSS + MT_CSS}</style>
    </div>
  );
}
const MT_CSS = `
.mt-stage{background:linear-gradient(160deg,#ff9f1c,#2ec4b6 70%,#118ab2);transition:filter .3s}
.mt-stage.is-slow{filter:saturate(.6) brightness(.85)}
.mt-stage.is-slow .dp-line.is-now{letter-spacing:.12em;transition:letter-spacing 1s}
.mt-stage.is-fast{animation:mtShake .25s 3}
.mt-fast{position:absolute;right:6%;bottom:18%;font-size:clamp(60px,10vw,130px);pointer-events:none;animation:mtRocket 1.2s forwards;z-index:4}
.rd-act{align-self:center;font-size:clamp(20px,3.4vw,34px);font-weight:900;color:#1d3557;background:#fff3c4;padding:6px 20px;border-radius:999px;box-shadow:0 4px 0 rgba(0,0,0,.15);animation:dpPop .3s}
.dp.is-big .rd-act{font-size:clamp(30px,4.6vw,64px)}
.mt-whard{font-weight:900;color:#fff3c4}
.dp-line.is-now .dp-w.is-sung.mt-whard{color:#ffd166!important}
.mt-card{background:#fff;border-radius:26px;padding:16px 12px;text-align:center;color:#1d3557;min-height:250px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;animation:dpPop .3s}
.mt-card.is-empty{gap:10px}.mt-peak{font-size:70px}.mt-card.is-empty b{font-size:20px}
.mt-emoji{font-size:60px;line-height:1}
.mt-beats,.mt-gymbeats{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
.mt-gymbeats{justify-content:flex-start;margin:6px 0}
.mt-beat{border-radius:14px;padding:6px 12px;font-weight:900;background:#e3fbf3;color:#1d3557;font-size:24px;transition:transform .12s}
.mt-beat.is-big{background:${BIG_C};color:#fff;font-size:34px}
.mt-beat.is-on{transform:scale(1.18);box-shadow:0 0 0 4px ${CLAP_C}}
.mt-card.is-big .mt-beat.is-big,.dp.is-big .mt-beat.is-big{font-size:48px}
.mt-claps{font-size:26px}.mt-claps i{font-style:normal;opacity:.35;display:inline-block;transition:all .1s}.mt-claps i.is-on{opacity:1;transform:scale(1.35)}.mt-claps b{color:${CLAP_C};font-size:28px;margin-left:6px}
.mt-kana{font-size:18px;color:${KANA_C}}.mt-kana s{opacity:.75}.mt-kana b{font-size:22px;margin-left:4px}
.bb-brief{background:#fff;color:#1d3557;border-radius:22px;padding:14px 18px;display:flex;flex-direction:column;gap:8px;text-align:left;font-size:clamp(16px,2.1vw,21px);max-width:760px;margin:0 auto 12px;box-shadow:0 4px 0 rgba(0,0,0,.12)}
.bb-brief small{display:block;font-size:.78em;opacity:.75;margin-top:2px}.bb-brief .bb-tip{background:#fff3c4;border-radius:12px;padding:6px 10px;font-weight:700}
.dp.is-big .bb-brief{font-size:clamp(20px,2.4vw,30px);max-width:1100px}
.ss-pairs{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;max-width:860px;margin:14px auto 0}
.ss-pair{display:flex}.ss-pair button{flex:1;border:3px solid var(--c);color:#1d3557;background:#fff;border-radius:16px;padding:10px 6px;font:inherit;font-weight:900;font-size:19px;cursor:pointer}
.ss-sub{font-size:17px;opacity:.85}
.bb-tapline{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:12px 0}
.bb-tap{border:3px solid #cfd4e0;background:#fff;border-radius:16px;padding:12px 18px;font:inherit;font-size:clamp(22px,3.6vw,34px);font-weight:800;color:#1d3557;cursor:pointer}
.bb-tap.is-ans{border-color:#2b9348;background:#e6f7ec}.bb-tap.is-bad{border-color:${KANA_C};background:#fde2e4;animation:dpShake .4s}
.mt-opts{display:flex;flex-direction:column;gap:12px;align-items:center;margin:12px 0}
.mt-opt{display:flex;flex-direction:column;align-items:center;gap:4px}.mt-opt small{font-size:18px}.mt-big{color:${BIG_C}}
.mt-timer{height:12px;border-radius:99px;background:#e9edf3;max-width:520px;margin:6px auto;overflow:hidden}.mt-timer i{display:block;height:100%;background:linear-gradient(90deg,${KANA_C},${BIG_C});transition:width 1s linear}
.mt-grid{display:grid;grid-template-columns:repeat(2,minmax(130px,220px));gap:12px;justify-content:center;margin-top:12px}
.mt-pic{display:flex;flex-direction:column;align-items:center;gap:4px}.mt-pic span{font-size:54px}.mt-pic small{font-size:16px;opacity:.7}
.mt-flash-good{box-shadow:inset 0 0 0 6px #2b9348;border-radius:20px}.mt-flash-bad{box-shadow:inset 0 0 0 6px ${KANA_C};border-radius:20px}
@keyframes mtShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
@keyframes mtRocket{0%{opacity:0;transform:translateY(40px)}20%{opacity:1}100%{opacity:0;transform:translateY(-260px)}}`;
