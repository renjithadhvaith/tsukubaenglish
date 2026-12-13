// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* 🤏 Squeeze It! (Sounds tab, every grade): consonant BLENDS without extra vowels.
   Japanese kids read flag as フ・ラ・ッ・グ (4 beats) and stop as ス・ト・ッ・プ; in English each blend is ONE push and the word is ONE clap.
   1) Reggae-pop duet karaoke (ACE-Step 1.5, scripts/colab/songs/squeeze.json → public/squeeze/song.mp3 + json): the blend letters
      light up glued together, and a big card shows ✅ FLAG = 1 clap vs ❌ フ・ラ・ッ・グ.
   2) Squeeze Machine: tap a word, the blend letters slide together into one box (like the classroom blend chart), hear it, count the claps.
   3) Games: "Fill the Blend" (🚩 __ag → fl) and "How many claps?" (flag 1, sticker 2, strawberry 3 — not the katakana count). */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { CSS } from './dubphonics';
import { useSong, SongLoading, loadSong, useLyricDelay, KaraokeTools } from '../lib/songload';

export const START = ['str', 'spr', 'squ', 'fl', 'cr', 'st', 'tw', 'sp', 'sq', 'cl', 'dr', 'tr', 'fr', 'gr', 'pl', 'bl', 'sn', 'sw', 'sm', 'sl', 'gl', 'br', 'pr', 'sk', 'sc'];
export const END = ['nch', 'mp', 'nd', 'lk', 'nt', 'ft', 'st', 'sk', 'lp'];
const START_C = '#2a9d8f', END_C = '#e63946';
/** split a word into [before, blend, middle, endBlend, after] so the blends can be drawn glued together */
export function blendParts(word: string): { pre: string; b1: string; mid: string; b2: string } {
  const w = word;
  const lw = w.toLowerCase();
  const b1 = START.find(b => lw.startsWith(b)) || '';
  const rest = lw.slice(b1.length);
  const b2 = rest.length > 1 ? END.find(b => rest.replace(/[^a-z]+$/, '').endsWith(b) && rest.replace(/[^a-z]+$/, '').length > b.length) || '' : '';
  const core = w.slice(b1.length), tail = core.match(/[^A-Za-z]+$/)?.[0] || '';
  const coreW = core.slice(0, core.length - tail.length);
  return { pre: w.slice(0, b1.length), b1: '', mid: b2 ? coreW.slice(0, coreW.length - b2.length) : coreW, b2: b2 ? coreW.slice(coreW.length - b2.length) + tail : tail };
}
/* the words the song squeezes: katakana (the mistake), and how many claps the English really has */
export const WORDS: Record<string, { kana: string; beats: number; emoji: string }> = {
  flag: { kana: 'フ・ラ・ッ・グ', beats: 4, emoji: '🚩' }, crab: { kana: 'ク・ラ・ブ', beats: 3, emoji: '🦀' },
  stop: { kana: 'ス・ト・ッ・プ', beats: 4, emoji: '🛑' }, twin: { kana: 'ツ・イ・ン', beats: 3, emoji: '👯' },
  strong: { kana: 'ス・ト・ロ・ン・グ', beats: 5, emoji: '💪' }, street: { kana: 'ス・ト・リ・ー・ト', beats: 5, emoji: '🛣️' },
  jump: { kana: 'ジャ・ン・プ', beats: 3, emoji: '🦘' }, hand: { kana: 'ハ・ン・ド', beats: 3, emoji: '✋' },
  milk: { kana: 'ミ・ル・ク', beats: 3, emoji: '🥛' }, lunch: { kana: 'ラ・ン・チ', beats: 3, emoji: '🍱' },
  squeeze: { kana: 'ス・ク・イ・ー・ズ', beats: 5, emoji: '🤏' }, spin: { kana: 'ス・ピ・ン', beats: 3, emoji: '🌀' },
  stomp: { kana: 'ス・ト・ン・プ', beats: 4, emoji: '🦶' }, clap: { kana: 'ク・ラ・ッ・プ', beats: 4, emoji: '👏' },
  drink: { kana: 'ド・リ・ン・ク', beats: 4, emoji: '🥤' },
};
type Sec = { part: string; lines: string[] };
/* must match the lyrics in scripts/colab/songs/squeeze.json (without the [section] tags) */
export const LYRICS: Sec[] = [
  { part: 'Intro', lines: ['Hey! Squeeze it! Squeeze it!', 'No extra sounds! Squeeze it!', "Two sounds, one push, let's go!"] },
  { part: 'Verse 1', lines: ['Fffff-lag! FLAG! Wave your flag!', 'Crab! Crab! Pinchy crab!', 'Sssss-top! STOP!', 'Twin! Twin! Twin, twin, twin!'] },
  { part: 'No extra sounds!', lines: ['Not "fu-ra-gu"! Just FLAG!', 'Not "su-to-ppu"! Just STOP!', 'Squeeze it tight, no gap!'] },
  { part: 'Chorus', lines: ['Flag! Crab! Stop! Twin!', 'Squeeze the sounds and spin, spin, spin!', 'Str-str-STRONG! Str-str-STREET!', 'Stomp your feet to the reggae beat!'] },
  { part: 'Verse 2', lines: ['Jump! Jump! Close your lips!', 'Hand! Hand! Clap your hands!', 'Milk! Milk! Drink your milk!', 'Lunch! Lunch! Time for lunch!'] },
  { part: 'Boy & girl', lines: ['Flag! Flag!', 'Strong! Strong!', 'Jump! Jump!', 'Lunch! Lunch!', 'No extra sounds! Squeeze, squeeze, SQUEEZE!'] },
  { part: 'Chorus', lines: ['Flag! Crab! Stop! Twin!', 'Squeeze the sounds and spin, spin, spin!', 'Str-str-STRONG! Str-str-STREET!', 'Stomp your feet to the reggae beat!'] },
  { part: 'Outro', lines: ['Flag, crab, stop, twin, STRONG!', 'Squeeze it! Squeeze it!', 'BOOM!'] },
];
/* what take 1 (seed 7, Renjith's pick) actually sings, with pinned line starts (Whisper hears "str-str-strong" as "strict, strict…") */
const CHORUS_1 = ['Flag! Crab! Stop! Twin!', 'Squeeze the sounds and spin, spin, spin!', 'Str-str-str-str-str-str-STREET!', 'Stomp your feet to the reggae beat!'];
const SUNG_1: Sec[] = [
  { part: 'Intro', lines: ['Hey! Hey! Squeeze it! Squeeze it! Squeeze it!', 'No extra sounds! Squeeze it!', "Two sounds, one push, let's go!"] },
  { part: 'Verse 1', lines: ['Flag! Flag! Wave your flag!', 'Crab! Crab! Pinchy crab!', 'Sssss-top! STOP!', 'Twin! Twin! Twin! Twin! Twin!'] },
  LYRICS[2],
  { part: 'Chorus', lines: CHORUS_1 },
  LYRICS[4],
  LYRICS[5],
  { part: 'Chorus', lines: [CHORUS_1[0], CHORUS_1[1], 'Str-str-str-str-str-STREET!', CHORUS_1[3]] },
  { part: 'Dance break', lines: ['🎶 Dance break! 🎶'] },
  { part: 'Outro', lines: ['Flag, crab, stop, twin, STRONG!', 'Stop, twin, STRONG!', 'Squeeze it! Squeeze it!', 'BOOM!'] },
];
const AT_1 = [0, 7.42, 10.28, 13.44, 16.08, 18.46, 20.48, 23.48, 26.46, 28.76, 34.02, 36.8, 39.6, 42.28, 45.18, 47.88, 50.74, 53.38,
  56.26, 58.56, 61.06, 64.5, 67.14, 72.84, 75.42, 78.42, 81.42, 83.72, 93.54, 95.4, 100.04, 102.78];
export const SONGS: { id: string; name: string; src: string; words: string; sung: Sec[]; at?: number[] }[] = [
  { id: '1', name: 'Song', src: '/squeeze/song.mp3', words: '/squeeze/song.json', sung: SUNG_1, at: AT_1 },
];
const linesOf = (sung: Sec[]) => sung.flatMap(sec => sec.lines.map(l => ({ l, part: sec.part })));

export function actionOf(line: string): string | null {
  const l = line.toLowerCase();
  if (/not "/.test(l)) return '🙅 No extra vowels!';
  if (/^boom/.test(l)) return '💥 BOOM!';
  if (/dance break/.test(l)) return '💃 Dance! Squeeze your fingers!';
  if (/wave your flag/.test(l)) return '🚩 Wave your flag!';
  if (/crab/.test(l) && !/flag/.test(l)) return '🦀 Pinch, pinch!';
  if (/^sssss|^stop/.test(l)) return '🛑 STOP!';
  if (/twin/.test(l) && !/flag/.test(l)) return '👯 Point to a friend!';
  if (/spin/.test(l)) return '🌀 Spin around!';
  if (/strong/.test(l) && /str-/.test(l)) return '💪 Show your muscles!';
  if (/stomp/.test(l)) return '🦶 Stomp, stomp!';
  if (/jump/.test(l)) return '🦘 Jump — close your lips!';
  if (/hand/.test(l)) return '👏 Clap your hands!';
  if (/milk/.test(l)) return '🥛 Drink!';
  if (/lunch/.test(l)) return '🍱 Yum!';
  if (/squeeze/.test(l)) return '🤏 Squeeze your fingers!';
  return null;
}

const ALIAS: Record<string, string> = { fffflag: 'flag', fflag: 'flag', flack: 'flag', ssstop: 'stop', sstop: 'stop', squeezer: 'squeeze', squeezed: 'squeeze', squeezing: 'squeeze', strict: 'str', strisk: 'str', lunge: 'lunch', twinn: 'twin', crabs: 'crab', boom: 'boom' };
const norm = (w: string) => { const n = w.toLowerCase().replace(/[^a-z']/g, ''); return ALIAS[n] || n; };
type Tok = { w: string; line: number; s: number };
export function buildToks(words: { w: string; s: number }[] | null, sung: Sec[] = SONGS[0].sung, at?: number[]) {
  const toks: Tok[] = []; let li = 0;
  sung.forEach(sec => sec.lines.forEach(l => { l.split(' ').forEach(w => w.split(/(?<=-)/).forEach(p => toks.push({ w: p, line: li, s: -1 }))); li++; }));
  if (at) {
    for (let i = 0; i < li; i++) {
      const a = at[i], b = i + 1 < li ? at[i + 1] : a + 4, lt = toks.filter(t => t.line === i);
      let k = 0;
      for (const sw of words || []) {
        if (sw.s < a - .25 || sw.s >= b - .1) continue;
        for (const piece of sw.w.split('-')) { const n = norm(piece); if (!n) continue; for (let j = k; j < Math.min(lt.length, k + 3); j++) if (norm(lt[j].w) === n) { lt[j].s = Math.max(a, sw.s); k = j + 1; break; } }
      }
      const step = Math.min(.5, (b - a - .2) / lt.length);
      lt.forEach((t, j) => { if (t.s < 0) t.s = j === 0 ? a : Math.max(lt[j - 1].s, a) + step; });
      for (let j = 1; j < lt.length; j++) if (lt[j].s < lt[j - 1].s) lt[j].s = lt[j - 1].s;
    }
  } else if (words) {
    let k = 0;
    for (const sw of words) {
      for (const piece of sw.w.split('-')) { const n = norm(piece); if (!n) continue; for (let j = k; j < Math.min(toks.length, k + 5); j++) if (norm(toks[j].w) === n) { toks[j].s = sw.s; k = j + 1; break; } }
    }
    // a word Whisper missed takes the time of the NEXT heard word, so a line never lights up while the last one is still being sung
    for (let i = toks.length - 2; i >= 0; i--) if (toks[i].s < 0) toks[i].s = toks[i + 1].s;
    for (let i = 1; i < toks.length; i++) if (toks[i].s < 0 || toks[i].s < toks[i - 1].s) toks[i].s = toks[i - 1].s;
  }
  const lineStart: number[] = []; toks.forEach(t => { if (lineStart[t.line] == null && t.s >= 0) lineStart[t.line] = t.s; });
  return { toks, lineStart };
}
/** the target word of a sung piece, if it is one of the squeeze words */
export function wordOf(raw: string): string | null { const w = norm(raw); return WORDS[w] ? w : null; }

/* a word drawn with its blend(s) glued together */
function Glued({ w, big = false }: { w: string; big?: boolean }) {
  const p = blendParts(w);
  return (
    <span className={'sq-glued' + (big ? ' is-big' : '')}>
      {p.pre && <b className="sq-b" style={{ ['--c' as any]: START_C }}>{p.pre}</b>}
      <span>{p.mid}</span>
      {p.b2 && /[a-z]/i.test(p.b2) ? <b className="sq-b" style={{ ['--c' as any]: END_C }}>{p.b2.replace(/[^A-Za-z]+$/, '')}</b> : null}
      {p.b2.match(/[^A-Za-z]+$/)?.[0]}
    </span>
  );
}
/* the big card: ✅ one push / one clap vs ❌ the katakana with extra vowels */
export function SqueezeCard({ word, t }: { word: string | null; t: number }) {
  if (!word) return <div className="sq-card is-empty"><div style={{ fontSize: 64 }}>🤏</div><b>Two sounds — ONE push!</b></div>;
  const W = WORDS[word], p = blendParts(word), squeeze = (Math.sin(t * 5) + 1) / 2;
  const letters = word.split('');
  const inB = (i: number) => i < p.pre.length || (p.b2 && i >= word.length - p.b2.length);
  return (
    <div className="sq-card" key={word}>
      <div className="sq-emoji">{W.emoji}</div>
      <div className="sq-boxes">{letters.map((ch, i) => (
        <span key={i} className={'sq-box' + (inB(i) ? ' is-b' : '')} style={inB(i) ? { ['--c' as any]: i < p.pre.length ? START_C : END_C, marginLeft: i > 0 && inB(i) && inB(i - 1) ? -10 - squeeze * 8 : 4 } : undefined}>{ch}</span>
      ))}</div>
      <div className="sq-claps">✅ <b>{word.toUpperCase()}</b> = 👏 1 clap</div>
      <div className="sq-kana">❌ {W.kana} = {W.beats} beats</div>
    </div>
  );
}
function useTicker(on = true) {
  const [t, setT] = useState(0);
  useEffect(() => { if (!on) return; let raf = 0; const s = performance.now(); const f = (n: number) => { setT((n - s) / 1000); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [on]);
  return t;
}

/* ---------- 1) Karaoke ---------- */
function Karaoke({ onNext }: { onNext: () => void }) {
  const audio = useRef<HTMLAudioElement | null>(null), lyric = useLyricDelay();
  const [si, setSi] = useState(() => { try { return Math.min(SONGS.length - 1, +(localStorage.getItem('squeeze-song') || 0) || 0); } catch { return 0; } });
  const song = SONGS[si] || SONGS[0], ALL_LINES = useMemo(() => linesOf(song.sung), [si]);
  const [words, setWords] = useState<any[] | null>(null), [ok, setOk] = useState(true), [playing, setPlaying] = useState(false), [t, setT] = useState(0);
  const tick = useTicker(), sl = useSong(song.src);
  useEffect(() => { if (sl.url) SONGS.forEach(x => loadSong(x.src)); }, [sl.url]);
  useEffect(() => { setWords(null); fetch(song.words).then(r => r.ok ? r.json() : null).then(setWords).catch(() => setWords(null)); }, [si]);
  const pickSong = (i: number) => { audio.current?.pause(); setPlaying(false); setT(0); setSi(i); try { localStorage.setItem('squeeze-song', String(i)); } catch { /* private mode */ } };
  useEffect(() => { let raf = 0; const f = () => { if (audio.current) setT(Math.max(0, audio.current.currentTime - lyric.ref.current)); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []);
  useEffect(() => () => { audio.current?.pause(); }, []);
  const { toks, lineStart } = useMemo(() => buildToks(words, song.sung, song.at), [words, si]);
  let cur = -1; lineStart.forEach((s, i) => { if (s != null && t >= s - .05) cur = i; });
  if (!playing && t === 0) cur = -1;
  const show = Math.max(0, cur), sec = ALL_LINES[show];
  let word: string | null = null;
  for (const x of toks) { if (x.s >= 0 && x.s <= t && t - x.s < 2.5) { const w = wordOf(x.w); if (w) word = w; } }
  if (!playing) word = null;
  const act = playing && cur >= 0 ? actionOf(sec.l) : null;
  const dur = audio.current && isFinite(audio.current.duration) ? audio.current.duration : 0;
  const seek = (x: number) => { const a = audio.current; if (!a) return; a.currentTime = Math.max(0, Math.min(dur || 0, x)); setT(a.currentTime); };
  const fmt = (x: number) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
  const toggle = () => { const a = audio.current; if (!a || !sl.url) return; if (a.paused) a.play().then(() => { setPlaying(true); setOk(true); }).catch(() => setOk(false)); else { a.pause(); setPlaying(false); } };
  const Line = ({ i, big }: { i: number; big: boolean }) => (
    <div className={'dp-line' + (big ? ' is-now' : '')} onClick={() => lineStart[i] != null && seek(lineStart[i] - .1)} title="Tap to sing this line">
      {toks.filter(x => x.line === i).map((x, j) => {
        const sung = big && playing && x.s >= 0 && t >= x.s, k = !!wordOf(x.w) || /^(str|squ|sp|st|cl|dr)/i.test(x.w.replace(/[^a-z]/gi, ''));
        return <span key={j} className={'dp-w' + (sung ? ' is-sung' : '') + (x.w.endsWith('-') ? ' is-joined' : '')}>{k ? <Glued w={x.w} /> : x.w}</span>;
      })}
    </div>
  );
  return (
    <div className="dp-stage sq-stage">
      {!sl.url && <SongLoading pct={sl.pct} failed={sl.failed} retry={sl.retry} icon="🤏" />}
      <audio ref={audio} src={sl.url || undefined} key={song.src} preload="auto" onLoadedMetadata={() => { setT(0); setOk(true); }} onEnded={() => { setPlaying(false); setT(0); }} onError={() => setOk(false)} />
      <div className="dp-top">
        <span className="dp-part">{cur < 0 ? '🤏 Squeeze It!' : sec.part}</span>
        {SONGS.length > 1 && <div className="rd-songs">{SONGS.map((x, i) => <button key={x.id} className={'rd-song' + (i === si ? ' is-on' : '')} onClick={() => pickSong(i)}>🎵 {x.name}</button>)}</div>}
        <div className="dp-legend"><span style={{ background: START_C }}>start blend</span><span style={{ background: END_C }}>end blend</span></div>
      </div>
      <div className="dp-body">
        <div className="dp-mouth is-on"><SqueezeCard word={word} t={tick} /></div>
        <div className="dp-lyrics">
          {act && <div className="rd-act" key={act}>{act}</div>}
          {show > 0 && <Line i={show - 1} big={false} />}
          <Line i={show} big={true} />
          {show + 1 < ALL_LINES.length && <Line i={show + 1} big={false} />}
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
        <button className="dp-next" onClick={() => { audio.current?.pause(); setPlaying(false); onNext(); }}>🤏 Squeeze Machine →</button>
      </div>
      {!ok && sl.url && <p style={{ textAlign: 'center', color: '#fff', opacity: .8 }}>Tap ▶ to play the song.</p>}
    </div>
  );
}

/* ---------- 2) Squeeze Machine ---------- */
function Machine({ onNext }: { onNext: () => void }) {
  const [w, setW] = useState('flag'), t = useTicker();
  const pick = (x: string) => { setW(x); say(x); };
  return (
    <div className="dp-lab">
      <p className="sq-rule"><b style={{ color: START_C }}>Blend</b> = two or three sounds pushed together with <b>NO vowel</b> in between. You still hear each sound — just fast!</p>
      <div className="dp-labcard" style={{ background: '#eef8f6', borderColor: START_C }}>
        <SqueezeCard word={w} t={t} />
        <div className="dp-how">
          <h3 style={{ color: START_C }}>{WORDS[w].emoji} {w}</h3>
          <p>👏 Clap ONCE and say it: <b>{w}!</b></p>
          <p>🙅 Not <b style={{ color: END_C }}>{WORDS[w].kana}</b> — no “u”, no “o” between the sounds.</p>
          <p className="dp-ja">ブレンドは子音をくっつけて一気に言う。間に母音（ウ・オ）を入れない！</p>
          <button className="dp-pill" onClick={() => say(w)}>🔊 Hear “{w}”</button>
        </div>
      </div>
      <div className="ss-pairs">{Object.keys(WORDS).map(x => <div key={x} className="ss-pair"><button style={{ ['--c' as any]: x === w ? END_C : START_C }} onClick={() => pick(x)}>{WORDS[x].emoji} <Glued w={x} /></button></div>)}</div>
      <div style={{ textAlign: 'center', marginTop: 16 }}><button className="dp-go" onClick={onNext}><span>🎮</span> Play: Fill the Blend <span>→</span></button></div>
    </div>
  );
}

/* ---------- 3) Games ---------- */
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - .5);
export const FILL: { w: string; b: string; e: string; end?: boolean }[] = [
  { w: 'flag', b: 'fl', e: '🚩' }, { w: 'crab', b: 'cr', e: '🦀' }, { w: 'stop', b: 'st', e: '🛑' }, { w: 'twin', b: 'tw', e: '👯' },
  { w: 'strong', b: 'str', e: '💪' }, { w: 'frog', b: 'fr', e: '🐸' }, { w: 'train', b: 'tr', e: '🚂' }, { w: 'drum', b: 'dr', e: '🥁' },
  { w: 'clap', b: 'cl', e: '👏' }, { w: 'snake', b: 'sn', e: '🐍' }, { w: 'star', b: 'st', e: '⭐' }, { w: 'grapes', b: 'gr', e: '🍇' },
  { w: 'jump', b: 'mp', e: '🦘', end: true }, { w: 'hand', b: 'nd', e: '✋', end: true }, { w: 'milk', b: 'lk', e: '🥛', end: true },
  { w: 'lunch', b: 'nch', e: '🍱', end: true }, { w: 'tent', b: 'nt', e: '⛺', end: true }, { w: 'gift', b: 'ft', e: '🎁', end: true },
];
const STARTS = ['fl', 'cr', 'st', 'tw', 'str', 'fr', 'tr', 'dr', 'cl', 'sn', 'gr'], ENDS = ['mp', 'nd', 'lk', 'nch', 'nt', 'ft'];
export function fillRound(it: typeof FILL[0]) {
  const pool = (it.end ? ENDS : STARTS).filter(b => b !== it.b);
  return shuffle([it.b, ...shuffle(pool).slice(0, 2)]);
}
function Done({ score, n, title, again, ctx, msg }: any) {
  useEffect(() => { if (score >= n - 1) sfx.win(); }, []);
  return (
    <div className="dp-done">
      <div style={{ fontSize: 60 }}>{score >= n - 1 ? '🤏🏆' : '🤏'}</div>
      <h2>{score} / {n}</h2><p>{score >= n - 1 ? msg : 'Nice try! Play again and beat your score!'}</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <button className="dp-pill" onClick={again}>🔁 Again</button>
        <button className="dp-pill" onClick={() => ctx.finish(score, n, { title })}>✅ Finish</button>
      </div>
    </div>
  );
}
function FillBlend({ ctx }: { ctx: GameCtx }) {
  const N = 10;
  const [items, setItems] = useState(() => shuffle(FILL).slice(0, N)), [i, setI] = useState(0), [score, setScore] = useState(0), [pick, setPick] = useState<string | null>(null);
  const it = items[i], opts = useMemo(() => (it ? fillRound(it) : []), [i, items]);
  useEffect(() => { if (it) setTimeout(() => say(it.w), 350); }, [i, items]);
  if (!it) return <Done score={score} n={N} title="Fill the Blend" ctx={ctx} msg="Blend boss! You squeezed them all!" again={() => { setItems(shuffle(FILL).slice(0, N)); setI(0); setScore(0); }} />;
  const rest = it.end ? it.w.slice(0, it.w.length - it.b.length) : it.w.slice(it.b.length);
  const choose = (b: string) => {
    if (pick) return; setPick(b); const ok = b === it.b; ctx.record(it.w, ok);
    if (ok) { setScore(x => x + 1); sfx.good(); say(it.w); } else sfx.bad();
    setTimeout(() => { setPick(null); setI(n => n + 1); }, ok ? 1200 : 2300);
  };
  const gap = <span className="sq-gap" style={{ ['--c' as any]: it.end ? END_C : START_C }}>{pick ? it.b : '__'}</span>;
  return (
    <div className="dp-game">
      <div className="dp-count">{i + 1} / {N} · ⭐ {score}</div>
      <div style={{ fontSize: 90 }}>{it.e}</div>
      <div className="sq-fill">{it.end ? <>{rest}{gap}</> : <>{gap}{rest}</>}</div>
      <button className="dp-listen" onClick={() => say(it.w)}>🔊 Listen again</button>
      <div className="sq-opts">{opts.map(b => <button key={b} className={'sq-opt' + (pick && b === it.b ? ' is-right' : '') + (pick === b && b !== it.b ? ' is-wrong' : '')} style={{ ['--c' as any]: it.end ? END_C : START_C }} onClick={() => choose(b)}>{b}</button>)}</div>
    </div>
  );
}
/* How many claps? English syllables, not katakana beats */
export const CLAPS: { w: string; n: number; kana: string; e: string }[] = [
  { w: 'flag', n: 1, kana: 'フラッグ', e: '🚩' }, { w: 'stop', n: 1, kana: 'ストップ', e: '🛑' }, { w: 'strong', n: 1, kana: 'ストロング', e: '💪' },
  { w: 'street', n: 1, kana: 'ストリート', e: '🛣️' }, { w: 'milk', n: 1, kana: 'ミルク', e: '🥛' }, { w: 'lunch', n: 1, kana: 'ランチ', e: '🍱' },
  { w: 'drink', n: 1, kana: 'ドリンク', e: '🥤' }, { w: 'spring', n: 1, kana: 'スプリング', e: '🌸' }, { w: 'sticker', n: 2, kana: 'ステッカー', e: '🏷️' },
  { w: 'pumpkin', n: 2, kana: 'パンプキン', e: '🎃' }, { w: 'sandwich', n: 2, kana: 'サンドイッチ', e: '🥪' }, { w: 'crayon', n: 2, kana: 'クレヨン', e: '🖍️' },
  { w: 'Christmas', n: 2, kana: 'クリスマス', e: '🎄' }, { w: 'strawberry', n: 3, kana: 'ストロベリー', e: '🍓' }, { w: 'triangle', n: 3, kana: 'トライアングル', e: '🔺' },
];
function HowManyClaps({ ctx }: { ctx: GameCtx }) {
  const N = 10;
  const [items, setItems] = useState(() => shuffle(CLAPS).slice(0, N)), [i, setI] = useState(0), [score, setScore] = useState(0), [pick, setPick] = useState<number | null>(null);
  const it = items[i];
  useEffect(() => { if (it) setTimeout(() => say(it.w), 350); }, [i, items]);
  if (!it) return <Done score={score} n={N} title="How many claps?" ctx={ctx} msg="Clap champion! English beats, not katakana beats!" again={() => { setItems(shuffle(CLAPS).slice(0, N)); setI(0); setScore(0); }} />;
  const kanaBeats = [...it.kana].filter(c => !'ャュョァィゥェォ'.includes(c)).length;
  const choose = (n: number) => {
    if (pick) return; setPick(n); const ok = n === it.n; ctx.record(it.w, ok);
    if (ok) { setScore(x => x + 1); sfx.good(); } else sfx.bad();
    setTimeout(() => { setPick(null); setI(k => k + 1); }, ok ? 1300 : 2600);
  };
  return (
    <div className="dp-game">
      <div className="dp-count">{i + 1} / {N} · ⭐ {score}</div>
      <div style={{ fontSize: 80 }}>{it.e}</div>
      <div className="sq-fill"><Glued w={it.w} big /></div>
      <p className="ss-sub">Katakana: {it.kana} = {kanaBeats} beats. But in ENGLISH… how many claps? 👏</p>
      <button className="dp-listen" onClick={() => say(it.w)}>🔊 Listen again</button>
      {pick != null && <div className="dp-reveal" style={{ color: START_C }}>{it.w} = {'👏'.repeat(it.n)} {it.n} clap{it.n > 1 ? 's' : ''}</div>}
      <div className="sq-opts">{[1, 2, 3].map(n => <button key={n} className={'sq-opt' + (pick != null && n === it.n ? ' is-right' : '') + (pick === n && n !== it.n ? ' is-wrong' : '')} style={{ ['--c' as any]: START_C }} onClick={() => choose(n)}>{'👏'.repeat(n)}<small>{n}</small></button>)}</div>
    </div>
  );
}
function Games({ ctx }: { ctx: GameCtx }) {
  const [mode, setMode] = useState<'fill' | 'claps'>('fill'), [run, setRun] = useState(0);
  return (
    <div>
      <div className="dp-tabs">
        <button className={'dp-tab' + (mode === 'fill' ? ' is-on' : '')} style={{ ['--c' as any]: START_C }} onClick={() => { setMode('fill'); setRun(r => r + 1); }}>🧩 Fill the Blend</button>
        <button className={'dp-tab' + (mode === 'claps' ? ' is-on' : '')} style={{ ['--c' as any]: END_C }} onClick={() => { setMode('claps'); setRun(r => r + 1); }}>👏 How many claps?</button>
      </div>
      {mode === 'fill' ? <FillBlend key={'f' + run} ctx={ctx} /> : <HowManyClaps key={'c' + run} ctx={ctx} />}
    </div>
  );
}

export function Squeeze({ ctx }: { ctx: GameCtx }) {
  const [stage, setStage] = useState<'song' | 'lab' | 'game'>('song'), [big, setBig] = useState(false), root = useRef<HTMLDivElement | null>(null);
  useEffect(() => { const f = () => { if (!document.fullscreenElement) setBig(false); }; document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  const toggleBig = () => { const el = root.current; if (!big) { setBig(true); el?.requestFullscreen?.().catch(() => {}); } else { setBig(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } };
  const tab = (s: typeof stage, l: string) => <button className={'dp-stab' + (stage === s ? ' is-on' : '')} onClick={() => { stopSpeech(); setStage(s); }}>{l}</button>;
  return (
    <div ref={root} className={'dp' + (big ? ' is-big' : '')} style={{ padding: 8 }}>
      <div className="dp-stabs">{tab('song', '🎵 1 Squeeze Song')}{tab('lab', '🤏 2 Squeeze Machine')}{tab('game', '🎮 3 Games')}
        <button className="dp-stab dp-bigbtn" onClick={toggleBig}>{big ? '✕ Normal size' : '📺 Big screen'}</button></div>
      {stage === 'song' && <Karaoke onNext={() => setStage('lab')} />}
      {stage === 'lab' && <Machine onNext={() => setStage('game')} />}
      {stage === 'game' && <Games ctx={ctx} />}
      <style>{CSS + SQ_CSS}</style>
    </div>
  );
}
const SQ_CSS = `
.sq-stage{background:linear-gradient(160deg,#16324a,#1f4d5c)}
.rd-act{align-self:center;font-size:clamp(20px,3.4vw,34px);font-weight:900;color:#1d3557;background:#fff3c4;padding:6px 20px;border-radius:999px;box-shadow:0 4px 0 rgba(0,0,0,.15);animation:dpPop .3s}
.dp.is-big .rd-act{font-size:clamp(30px,4.6vw,64px)}
.rd-songs{display:flex;gap:6px}.rd-song{border:none;border-radius:999px;padding:6px 14px;font:inherit;font-weight:800;font-size:14px;background:rgba(255,255,255,.25);color:#fff;cursor:pointer}.rd-song.is-on{background:#fff;color:#1d3557}
.sq-glued{display:inline-flex;align-items:baseline}
.sq-b{color:#fff;background:var(--c);border-radius:.3em;padding:0 .12em;letter-spacing:-.04em;box-shadow:0 2px 0 rgba(0,0,0,.2)}
.sq-glued.is-big{font-size:clamp(46px,8vw,90px);font-weight:900}
.sq-card{background:#fff;border-radius:26px;padding:16px 12px;text-align:center;color:#1d3557;min-height:250px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;animation:dpPop .3s}
.sq-card.is-empty{opacity:.85}
.sq-emoji{font-size:58px;line-height:1}
.sq-boxes{display:flex;align-items:center}
.sq-box{width:46px;height:56px;border:3px solid #1d3557;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:900;margin-left:4px;background:#fff;transition:margin .1s}
.sq-box.is-b{background:var(--c);color:#fff;border-color:var(--c);position:relative;z-index:1}
.dp.is-big .sq-box{width:70px;height:84px;font-size:52px}
.sq-claps{font-size:22px}.sq-kana{font-size:18px;color:#e63946}.sq-kana s{text-decoration-thickness:3px}
.dp.is-big .sq-claps{font-size:34px}.dp.is-big .sq-kana{font-size:28px}
.sq-rule{text-align:center;font-size:18px;max-width:760px;margin:0 auto 12px}
.ss-pairs{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;max-width:860px;margin:14px auto 0}
.ss-pair{display:flex}.ss-pair button{flex:1;border:3px solid var(--c);color:#1d3557;background:#fff;border-radius:16px;padding:10px 6px;font:inherit;font-weight:900;font-size:20px;cursor:pointer}
.ss-sub{font-size:17px;opacity:.8}
.sq-fill{font-size:clamp(50px,9vw,96px);font-weight:900;color:#1d3557;letter-spacing:.02em}
.sq-gap{display:inline-block;min-width:1.6em;border-bottom:6px solid var(--c);color:var(--c);text-align:center}
.sq-opts{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;margin-top:12px}
.sq-opt{min-width:120px;padding:16px 22px;border-radius:22px;border:4px solid var(--c);background:#fff;color:var(--c);font:inherit;font-size:clamp(28px,4vw,44px);font-weight:900;cursor:pointer;display:flex;flex-direction:column;align-items:center}
.sq-opt small{font-size:18px}
.sq-opt.is-right{background:#d8f5e3;border-color:#2b9348;color:#2b9348}.sq-opt.is-wrong{background:#fde2e4;border-color:#e63946;color:#e63946;animation:dpShake .4s}`;
