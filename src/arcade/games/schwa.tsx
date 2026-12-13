// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* 🍌 Schwa Sneak Attack! (Sounds tab, Grade 5+): the lazy "uh" (schwa /ə/), the most common vowel in English.
   Katakana says バ・ナ・ナ (three equal beats); English says buh-NA-nuh (one BIG beat, two lazy "uh"s).
   From Renjith's English folder ("Phonics, Cases": Schwa-Sneak Attack — banana, pencil, family, cabbage) and a follow-on
   from Big Beat: schwa is WHY small words sound small ("a cup of tea" → "uh cup uh tea").
   Dance: "shh…" = crouch and creep, "UH!" = JUMP UP, lazy uh = flop like a noodle, big beat = jump.
   1) Party karaoke (ACE-Step 1.5, scripts/colab/songs/schwa.json → public/schwa/song.mp3 + json) with a syllable card
      (BIG box for the stressed beat, sleepy 😴 boxes for the schwa, and the katakana that gives every beat the same size).
   2) Schwa Spotter: tap any of 16 words to see and hear where the schwa sneaks in.
   3) Games: "Find the Sneaky Schwa" (tap the lazy syllables) and "Lazy Small Words" (tap the small words that turn into uh). */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { CSS } from './dubphonics';
import { useSong, SongLoading, loadSong, useLyricDelay, KaraokeTools } from '../lib/songload';

const BIG_C = '#ff006e', LAZY_C = '#8d99ae';
/* each word: its spelling split into syllables, which syllable is BIG, which are lazy (schwa), how it sounds, katakana */
export const WORDS: Record<string, { parts: string[]; big: number; lazy: number[]; sound: string[]; kana: string; e: string }> = {
  banana: { parts: ['ba', 'na', 'na'], big: 1, lazy: [0, 2], sound: ['buh', 'NA', 'nuh'], kana: 'バ・ナ・ナ', e: '🍌' },
  panda: { parts: ['pan', 'da'], big: 0, lazy: [1], sound: ['PAN', 'duh'], kana: 'パ・ン・ダ', e: '🐼' },
  pizza: { parts: ['piz', 'za'], big: 0, lazy: [1], sound: ['PEET', 'suh'], kana: 'ピ・ザ', e: '🍕' },
  family: { parts: ['fam', 'i', 'ly'], big: 0, lazy: [1], sound: ['FAM', 'uh', 'lee'], kana: 'ファ・ミ・リー', e: '👨‍👩‍👧' },
  gorilla: { parts: ['go', 'ril', 'la'], big: 1, lazy: [0, 2], sound: ['guh', 'RIL', 'uh'], kana: 'ゴ・リ・ラ', e: '🦍' },
  lemon: { parts: ['lem', 'on'], big: 0, lazy: [1], sound: ['LEM', 'un'], kana: 'レ・モ・ン', e: '🍋' },
  pencil: { parts: ['pen', 'cil'], big: 0, lazy: [1], sound: ['PEN', 'sul'], kana: 'ペ・ン・シ・ル', e: '✏️' },
  sofa: { parts: ['so', 'fa'], big: 0, lazy: [1], sound: ['SOH', 'fuh'], kana: 'ソ・ファ', e: '🛋️' },
  zebra: { parts: ['ze', 'bra'], big: 0, lazy: [1], sound: ['ZEE', 'bruh'], kana: 'シ・マ・ウ・マ', e: '🦓' },
  tomato: { parts: ['to', 'ma', 'to'], big: 1, lazy: [0], sound: ['tuh', 'MAY', 'toh'], kana: 'ト・マ・ト', e: '🍅' },
  computer: { parts: ['com', 'pu', 'ter'], big: 1, lazy: [0, 2], sound: ['kum', 'PYOO', 'ter'], kana: 'コン・ピュー・ター', e: '💻' },
  camera: { parts: ['cam', 'e', 'ra'], big: 0, lazy: [1, 2], sound: ['CAM', 'uh', 'ruh'], kana: 'カ・メ・ラ', e: '📷' },
  seven: { parts: ['sev', 'en'], big: 0, lazy: [1], sound: ['SEV', 'un'], kana: 'セ・ブ・ン', e: '7️⃣' },
  lion: { parts: ['li', 'on'], big: 0, lazy: [1], sound: ['LIE', 'un'], kana: 'ラ・イ・オ・ン', e: '🦁' },
  koala: { parts: ['ko', 'a', 'la'], big: 1, lazy: [2], sound: ['koh', 'AH', 'luh'], kana: 'コ・ア・ラ', e: '🐨' },
  Canada: { parts: ['Can', 'a', 'da'], big: 0, lazy: [1, 2], sound: ['CAN', 'uh', 'duh'], kana: 'カ・ナ・ダ', e: '🇨🇦' },
};
/* sung spellings → the word */
const SUNG_SPELL: Record<string, string> = { 'buh-na-nuh': 'banana', 'pan-duh': 'panda', 'peet-suh': 'pizza', 'fam-uh-lee': 'family', 'guh-ril-uh': 'gorilla', 'lem-un': 'lemon' };

type Sec = { part: string; lines: string[] };
/* must match the lyrics in scripts/colab/songs/schwa.json (without the [section] tags) */
export const LYRICS: Sec[] = [
  { part: 'Intro', lines: ['Shh... shh... something is sneaking...', "Shh... it's a lazy little sound...", 'UH!', 'Schwa! Schwa! Sneak attack!'] },
  { part: 'Verse 1', lines: ['Banana! Banana!', 'buh-NA-nuh! buh-NA-nuh!', 'Panda! Panda!', 'PAN-duh! PAN-duh!', 'Pizza! Pizza!', 'PEET-suh! PEET-suh!'] },
  { part: 'Who is lazy?', lines: ['Who is lazy? Uh!', 'Who is sleepy? Uh!', 'Who is sneaking in my words?', 'Uh! Uh! Uh!'] },
  { part: 'Chorus', lines: ['Schwa, schwa, sneak attack!', 'Lazy little uh is coming back!', 'Big beat, jump! Small beat, flop!', 'Uh, uh, uh, never stop!'] },
  { part: 'Verse 2', lines: ['Family! Family!', 'FAM-uh-lee! FAM-uh-lee!', 'Gorilla! Gorilla!', 'guh-RIL-uh! guh-RIL-uh!', 'Lemon! Lemon!', 'LEM-un! LEM-un!'] },
  { part: 'Small words get lazy too!', lines: ['A cup of tea? Uh cup uh tea!', 'I want a banana! I want uh buh-NA-nuh!', 'Shh... freeze...', 'UH!'] },
  { part: 'Chorus', lines: ['Schwa, schwa, sneak attack!', 'Lazy little uh is coming back!', 'Big beat, jump! Small beat, flop!', 'Uh, uh, uh, never stop!'] },
  { part: 'Outro', lines: ['Shh... the schwa is sleeping...', 'UH! Boom!'] },
];
/* what take 1 (seed 7, Renjith's pick) sings, with pinned line starts: "SCHWA!" is the jump-up shout, the chorus comes four times,
   the freeze is long ("Freeze… you!") and the last "UH!" comes before BOOM */
const CH = ['Schwa, schwa, sneak attack!', 'Lazy little uh is coming back!', 'Big beat, jump! Small beat, flop!', 'Uh, uh, uh, never stop!'];
const SUNG_1: Sec[] = [
  { part: 'Intro', lines: ['Shh... something is sneaking...', "Shh... it's a lazy little sound...", 'SCHWA!', 'Schwa, schwa, sneak attack!'] },
  { part: 'Verse 1', lines: ['Banana! Banana!', 'buh-NA-nuh! buh-NA-nuh! buh-NA-nuh!', 'Panda! Panda!', 'PAN-duh! PAN-duh!', 'Pizza! Pizza! PEET-suh!'] },
  { part: 'Who is lazy?', lines: ['Who is lazy?', 'Who is sleepy?', 'Who is lazy?', 'Who is sleepy?', 'Who is sneaking in my words?'] },
  { part: 'Chorus', lines: CH },
  { part: 'Chorus', lines: [CH[0], CH[1], CH[2], 'Uh, uh, uh, uh, never stop!'] },
  { part: 'Verse 2', lines: ['Family! Family!', 'FAM-uh-lee! FAM-uh-lee!', 'Gorilla! Gorilla!', 'Lemon! Lemon!', 'LEM-un! LEM-un!'] },
  { part: 'Small words get lazy too!', lines: ['A cup of tea? Uh cup uh tea!', 'Hey! I want a banana! I want uh buh-NA-nuh!', 'No, no, no!', 'Freeze... you!', 'You!', 'Freeze... you!'] },
  { part: 'Chorus', lines: CH },
  { part: 'Chorus', lines: CH },
  { part: 'Outro', lines: ['Shh... the schwa is sleeping...', 'UH! Boom!'] },
];
const AT_1 = [0, 3.16, 7.3, 10.16, 15.96, 16.82, 20.24, 21.18, 22.3, 24.52, 26.88, 29.14, 31.36, 33.42,
  37.76, 39.9, 42.06, 44.24, 46.5, 48.46, 50.64, 52.44, 57.78, 59.06, 61.04, 63.4, 64.6,
  65.94, 67.7, 69.84, 71.22, 74.2, 78.32, 80.26, 83.1, 84.92, 87.14, 89.38, 91.7, 93.58, 95.82, 99.6, 103.76];
export const SONGS: { id: string; name: string; src: string; words: string; sung: Sec[]; at?: number[] }[] = [
  { id: '1', name: 'Song', src: '/schwa/song.mp3', words: '/schwa/song.json', sung: SUNG_1, at: AT_1 },
];
const linesOf = (sung: Sec[]) => sung.flatMap(sec => sec.lines.map(l => ({ l, part: sec.part })));

/** the schwa word a lyric line is about (spelled or sung-spelled) */
export function wordOfLine(line: string): string | null {
  const l = line.toLowerCase();
  for (const [k, v] of Object.entries(SUNG_SPELL)) if (l.includes(k)) return v;
  for (const k of Object.keys(WORDS)) if (new RegExp('\\b' + k.toLowerCase() + '\\b').test(l)) return k;
  return null;
}
export function actionOf(line: string): string | null {
  const l = line.toLowerCase();
  if (/freeze/.test(l)) return '🧊 FREEZE!';
  if (/^no, no, no/.test(l)) return '🙅 No, no, no!';
  if ((/^uh!( boom)?/.test(l) && !/uh! uh!/.test(l)) || /^schwa!$/.test(l) || /^you!$/.test(l)) return '⬆️ JUMP UP!';
  if (/^shh/.test(l)) return '🤫 Crouch… creep…';
  if (/sneak attack/.test(l)) return '🥷 Sneak attack pose!';
  if (/uh! uh! uh!|uh, uh, uh/.test(l)) return '⬆️ Jump! Jump! Jump!';
  if (/lazy\?|sleepy\?/.test(l)) return '😴 Flop like a noodle!';
  if (/big beat, jump/.test(l)) return '⬆️ Jump! 😴 Flop!';
  if (/cup of tea|i want a/.test(l)) return '☕ Small words get lazy too!';
  if (/[a-z]+-[a-z]+/i.test(line)) return '😴 flop on uh · ⬆️ jump on the BIG beat';
  if (wordOfLine(line)) return '📣 Say it!';
  return null;
}
const ALIAS: Record<string, string> = { schwab: 'schwa', schwa: 'schwa', shwa: 'schwa', schwah: 'schwa', bananas: 'banana', pizzas: 'pizza', gorillas: 'gorilla', ah: 'uh', huh: 'uh', a: 'a' };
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
    for (let i = toks.length - 2; i >= 0; i--) if (toks[i].s < 0) toks[i].s = toks[i + 1].s;
    for (let i = 1; i < toks.length; i++) if (toks[i].s < 0 || toks[i].s < toks[i - 1].s) toks[i].s = toks[i - 1].s;
  }
  const lineStart: number[] = []; toks.forEach(t => { if (lineStart[t.line] == null && t.s >= 0) lineStart[t.line] = t.s; });
  return { toks, lineStart };
}
/** a lyric piece is "lazy" when it is a sung schwa syllable (buh-, nuh, uh…) */
export const isLazy = (w: string) => /^(uh|buh|nuh|duh|suh|un|guh|lee)\b/i.test(w.replace(/[^a-z]/gi, '').toLowerCase()) && !/[A-Z]{2}/.test(w);
export const isBigSyl = (w: string) => /[A-Z]{2,}/.test(w);

/* the syllable card: BIG box for the beat, sleepy boxes for the schwa, katakana underneath */
export function SylCard({ word, t, big = false }: { word: string | null; t: number; big?: boolean }) {
  if (!word) return (
    <div className="sc-card is-empty"><div className="sc-ninja">🥷</div><b>Who is sneaking in my words?</b><span>The lazy <b className="sc-uh">uh</b>!</span></div>
  );
  const W = WORDS[word], bob = Math.sin(t * 6) * 3;
  return (
    <div className={'sc-card' + (big ? ' is-big' : '')} key={word}>
      <div className="sc-emoji">{W.e}</div>
      <div className="sc-syls">{W.sound.map((s, i) => {
        const lazy = W.lazy.includes(i), bigS = i === W.big;
        return <span key={i} className={'sc-syl' + (bigS ? ' is-big' : lazy ? ' is-lazy' : '')} style={lazy ? { transform: `translateY(${bob}px) rotate(${bob}deg)` } : undefined}>{lazy && <i>😴</i>}{s}</span>;
      })}</div>
      <div className="sc-spell">{W.parts.map((p, i) => <span key={i} className={W.lazy.includes(i) ? 'is-lazy' : i === W.big ? 'is-big' : ''}>{p}</span>)}</div>
      <div className="sc-kana">❌ {W.kana} <small>every beat the same</small></div>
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
  const [si, setSi] = useState(0);
  const song = SONGS[si] || SONGS[0], ALL_LINES = useMemo(() => linesOf(song.sung), [si]);
  const [words, setWords] = useState<any[] | null>(null), [ok, setOk] = useState(true), [playing, setPlaying] = useState(false), [t, setT] = useState(0);
  const tick = useTicker(), sl = useSong(song.src);
  useEffect(() => { if (sl.url) SONGS.forEach(x => loadSong(x.src)); }, [sl.url]);
  useEffect(() => { setWords(null); fetch(song.words).then(r => r.ok ? r.json() : null).then(setWords).catch(() => setWords(null)); }, [si]);
  useEffect(() => { let raf = 0; const f = () => { if (audio.current) setT(Math.max(0, audio.current.currentTime - lyric.ref.current)); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []);
  useEffect(() => () => { audio.current?.pause(); }, []);
  const { toks, lineStart } = useMemo(() => buildToks(words, song.sung, song.at), [words, si]);
  let cur = -1; lineStart.forEach((s, i) => { if (s != null && t >= s - .05) cur = i; });
  if (!playing && t === 0) cur = -1;
  const show = Math.max(0, cur), sec = ALL_LINES[show];
  // the card keeps the last word sung until a new one comes
  let word: string | null = null;
  for (let i = 0; i <= cur; i++) { const w = wordOfLine(ALL_LINES[i].l); if (w) word = w; }
  if (!playing) word = null;
  const act = playing && cur >= 0 ? actionOf(sec.l) : null;
  const freeze = act === '🧊 FREEZE!', jump = act === '⬆️ JUMP UP!' && t - (lineStart[cur] || 0) < 1.2, shh = act === '🤫 Crouch… creep…';
  const dur = audio.current && isFinite(audio.current.duration) ? audio.current.duration : 0;
  const seek = (x: number) => { const a = audio.current; if (!a) return; a.currentTime = Math.max(0, Math.min(dur || 0, x)); setT(a.currentTime); };
  const fmt = (x: number) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
  const toggle = () => { const a = audio.current; if (!a || !sl.url) return; if (a.paused) a.play().then(() => { setPlaying(true); setOk(true); }).catch(() => setOk(false)); else { a.pause(); setPlaying(false); } };
  const Line = ({ i, big }: { i: number; big: boolean }) => (
    <div className={'dp-line' + (big ? ' is-now' : '')} onClick={() => lineStart[i] != null && seek(lineStart[i] - .1)} title="Tap to sing this line">
      {toks.filter(x => x.line === i).map((x, j) => {
        const sung = big && playing && x.s >= 0 && t >= x.s;
        const cls = isBigSyl(x.w) ? ' sc-wbig' : isLazy(x.w) ? ' sc-wlazy' : '';
        return <span key={j} className={'dp-w' + (sung ? ' is-sung' : '') + cls + (x.w.endsWith('-') ? ' is-joined' : '')}>{x.w}</span>;
      })}
    </div>
  );
  return (
    <div className={'dp-stage sc-stage' + (shh ? ' is-shh' : '') + (jump ? ' is-jump' : '')}>
      {!sl.url && <SongLoading pct={sl.pct} failed={sl.failed} retry={sl.retry} icon="🍌" />}
      <audio ref={audio} src={sl.url || undefined} key={song.src} preload="auto" onLoadedMetadata={() => { setT(0); setOk(true); }} onEnded={() => { setPlaying(false); setT(0); }} onError={() => setOk(false)} />
      <div className="dp-top">
        <span className="dp-part">{cur < 0 ? '🍌 Schwa Sneak Attack!' : sec.part}</span>
        <div className="dp-legend"><span style={{ background: BIG_C }}>⬆️ BIG beat = jump</span><span style={{ background: LAZY_C }}>😴 uh = flop</span></div>
      </div>
      <div className="dp-body">
        <div className="dp-mouth is-on"><SylCard word={word} t={tick} /></div>
        <div className="dp-lyrics">
          {cur < 0 && !playing ? <SchwaBrief /> : <>
            {act && !freeze && <div className={'rd-act' + (jump ? ' sc-jumpact' : '')} key={act + cur}>{act}</div>}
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
        <button className="dp-next" onClick={() => { audio.current?.pause(); setPlaying(false); onNext(); }}>🍌 Schwa Spotter →</button>
      </div>
      {!ok && sl.url && <p style={{ textAlign: 'center', color: '#fff', opacity: .8 }}>Tap ▶ to play the song.</p>}
      {freeze && <div className="dp-freeze">🧊 FREEZE!</div>}
      {jump && <div className="sc-boom">UH!</div>}
    </div>
  );
}
/* what the schwa is, before ▶ */
export function SchwaBrief() {
  return (
    <div className="bb-brief">
      <div>😴 <b>Schwa</b> = the <b>lazy “uh”</b> sound. Your mouth is relaxed, your tongue is sleepy — just <b className="sc-uh">uh</b>.</div>
      <div>🍌 It sneaks into the <b>small beats</b> of a word: <b>buh-NA-nuh</b>, <b>PAN-duh</b>, <b>FAM-uh-lee</b>.<small>It's the most common sound in English!</small></div>
      <div className="bb-tip">❌ バ・ナ・ナ (every beat the same) → ✅ buh-<b style={{ color: BIG_C }}>NA</b>-nuh (one BIG beat, two lazy uh)</div>
      <div className="bb-tip" style={{ background: '#e8f4ff' }}>💃 Dance: <b>shh…</b> crouch and creep · <b>UH!</b> JUMP UP · lazy uh = flop like a noodle</div>
      <div className="dp-ja">シュワ＝力の抜けた「ア」。弱い音節はみんな「ア」になる！ バナナ → bə-NA-nə</div>
    </div>
  );
}

/* ---------- 2) Schwa Spotter ---------- */
function Spotter({ onNext }: { onNext: () => void }) {
  const [w, setW] = useState('banana'), t = useTicker();
  const W = WORDS[w];
  return (
    <div className="dp-lab">
      <SchwaBrief />
      <div className="dp-labcard" style={{ background: '#fff0f7', borderColor: BIG_C }}>
        <SylCard word={w} t={t} big />
        <div className="dp-how">
          <h3 style={{ color: BIG_C }}>{W.e} {w}</h3>
          <p>⬆️ BIG beat: <b>{W.parts[W.big]}</b> — jump on it!</p>
          <p>😴 Lazy uh: <b>{W.lazy.map(i => W.parts[i]).join(', ')}</b> — flop!</p>
          <p className="dp-ja">カタカナ：{W.kana}（全部同じ強さ）</p>
          <button className="dp-pill" onClick={() => say(w)}>🔊 Hear “{w}”</button>
        </div>
      </div>
      <div className="ss-pairs">{Object.keys(WORDS).map(x => <div key={x} className="ss-pair"><button style={{ ['--c' as any]: x === w ? BIG_C : LAZY_C }} onClick={() => { setW(x); say(x); }}>{WORDS[x].e} {x}</button></div>)}</div>
      <div style={{ textAlign: 'center', marginTop: 16 }}><button className="dp-go" onClick={onNext}><span>🎮</span> Play: Find the Sneaky Schwa <span>→</span></button></div>
    </div>
  );
}

/* ---------- 3) Games ---------- */
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - .5);
function Done({ score, n, title, again, ctx }: any) {
  useEffect(() => { if (score >= n - 1) sfx.win(); }, []);
  return (
    <div className="dp-done">
      <div style={{ fontSize: 60 }}>{score >= n - 1 ? '🥷🏆' : '🍌'}</div>
      <h2>{score} / {n}</h2><p>{score >= n - 1 ? 'Schwa catcher! No sneaky uh can hide from you!' : 'Nice try! Play again and catch more schwas!'}</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <button className="dp-pill" onClick={again}>🔁 Again</button>
        <button className="dp-pill" onClick={() => ctx.finish(score, n, { title })}>✅ Finish</button>
      </div>
    </div>
  );
}
/* tap the lazy syllables of a word */
function SneakySchwa({ ctx }: { ctx: GameCtx }) {
  const N = 8;
  const [items, setItems] = useState(() => shuffle(Object.keys(WORDS)).slice(0, N)), [i, setI] = useState(0), [score, setScore] = useState(0), [sel, setSel] = useState<number[]>([]), [done, setDone] = useState(false);
  const t = useTicker(), w = items[i];
  useEffect(() => { if (w) { setSel([]); setDone(false); setTimeout(() => say(w), 300); } }, [i, items]);
  if (!w) return <Done score={score} n={N} title="Find the Sneaky Schwa" ctx={ctx} again={() => { setItems(shuffle(Object.keys(WORDS)).slice(0, N)); setI(0); setScore(0); }} />;
  const W = WORDS[w], right = done && W.lazy.length === sel.length && W.lazy.every(x => sel.includes(x));
  const check = () => { const ok = W.lazy.length === sel.length && W.lazy.every(x => sel.includes(x)); setDone(true); ctx.record(w, ok); if (ok) { setScore(s => s + 1); sfx.good(); } else sfx.bad(); };
  return (
    <div className="dp-game">
      <div className="dp-count">{i + 1} / {N} · ⭐ {score}</div>
      <div style={{ fontSize: 80 }}>{W.e}</div>
      <p className="ss-sub">🥷 Tap the <b style={{ color: LAZY_C }}>lazy “uh”</b> parts — where is the schwa sneaking?</p>
      <div className="bb-tapline">{W.parts.map((p, k) => (
        <button key={k} className={'bb-tap' + (sel.includes(k) ? ' is-sel' : '') + (done && W.lazy.includes(k) ? ' is-ans' : '') + (done && sel.includes(k) && !W.lazy.includes(k) ? ' is-bad' : '')} onClick={() => !done && setSel(x => (x.includes(k) ? x.filter(y => y !== k) : [...x, k]))}>{p}</button>
      ))}</div>
      <button className="dp-listen" onClick={() => say(w)}>🔊 Listen again</button>
      {done && <><SylCard word={w} t={t} /><div className="dp-reveal" style={{ color: right ? '#2b9348' : BIG_C }}>{right ? '😴 You caught every schwa!' : 'The lazy uh: ' + W.lazy.map(x => W.parts[x]).join(' · ')}</div></>}
      {!done ? <button className="dp-go" onClick={check} disabled={!sel.length}><span>🥷</span> Catch!</button> : <button className="dp-go" onClick={() => setI(n => n + 1)}><span>➡️</span> Next</button>}
    </div>
  );
}
/* tap the small words that turn into "uh" */
export const SMALLS: { s: string; lazy: number[] }[] = [
  { s: 'I want a banana', lazy: [2] }, { s: 'a cup of tea', lazy: [0, 2] }, { s: "Let's go to the park", lazy: [2, 3] }, { s: 'salt and pepper', lazy: [1] },
  { s: 'a piece of cake', lazy: [0, 2] }, { s: 'I want to eat', lazy: [2] }, { s: 'a dog and a cat', lazy: [0, 2, 3] }, { s: 'Can you swim?', lazy: [0] },
  { s: 'the top of the tree', lazy: [0, 2, 3] }, { s: 'I have a pen', lazy: [2] },
];
function LazySmall({ ctx }: { ctx: GameCtx }) {
  const N = 8;
  const [items, setItems] = useState(() => shuffle(SMALLS).slice(0, N)), [i, setI] = useState(0), [score, setScore] = useState(0), [sel, setSel] = useState<number[]>([]), [done, setDone] = useState(false);
  const it = items[i];
  useEffect(() => { if (it) { setSel([]); setDone(false); setTimeout(() => say(it.s), 300); } }, [i, items]);
  if (!it) return <Done score={score} n={N} title="Lazy Small Words" ctx={ctx} again={() => { setItems(shuffle(SMALLS).slice(0, N)); setI(0); setScore(0); }} />;
  const ws = it.s.split(' '), right = done && it.lazy.length === sel.length && it.lazy.every(x => sel.includes(x));
  const check = () => { const ok = it.lazy.length === sel.length && it.lazy.every(x => sel.includes(x)); setDone(true); ctx.record(it.s, ok); if (ok) { setScore(s => s + 1); sfx.good(); } else sfx.bad(); };
  return (
    <div className="dp-game">
      <div className="dp-count">{i + 1} / {N} · ⭐ {score}</div>
      <p className="ss-sub">☕ Which <b>small words</b> get lazy and turn into <b className="sc-uh">uh</b>?</p>
      <div className="bb-tapline">{ws.map((w, k) => (
        <button key={k} className={'bb-tap' + (sel.includes(k) ? ' is-sel' : '') + (done && it.lazy.includes(k) ? ' is-ans' : '') + (done && sel.includes(k) && !it.lazy.includes(k) ? ' is-bad' : '')} onClick={() => !done && setSel(x => (x.includes(k) ? x.filter(y => y !== k) : [...x, k]))}>
          {done && it.lazy.includes(k) ? <><s style={{ opacity: .5 }}>{w}</s> <b className="sc-uh">uh</b></> : w}
        </button>
      ))}</div>
      <button className="dp-listen" onClick={() => say(it.s)}>🔊 Listen again</button>
      {done && <div className="dp-reveal" style={{ color: right ? '#2b9348' : BIG_C }}>{right ? '😴 Lazy small words caught!' : 'These turn into uh: ' + it.lazy.map(x => ws[x]).join(' · ')}</div>}
      {!done ? <button className="dp-go" onClick={check} disabled={!sel.length}><span>😴</span> Check</button> : <button className="dp-go" onClick={() => setI(n => n + 1)}><span>➡️</span> Next</button>}
    </div>
  );
}
function Games({ ctx }: { ctx: GameCtx }) {
  const [mode, setMode] = useState<'sneak' | 'small'>('sneak'), [run, setRun] = useState(0);
  return (
    <div>
      <div className="dp-tabs">
        <button className={'dp-tab' + (mode === 'sneak' ? ' is-on' : '')} style={{ ['--c' as any]: BIG_C }} onClick={() => { setMode('sneak'); setRun(r => r + 1); }}>🥷 Find the Sneaky Schwa</button>
        <button className={'dp-tab' + (mode === 'small' ? ' is-on' : '')} style={{ ['--c' as any]: '#457b9d' }} onClick={() => { setMode('small'); setRun(r => r + 1); }}>☕ Lazy Small Words</button>
      </div>
      {mode === 'sneak' ? <SneakySchwa key={'s' + run} ctx={ctx} /> : <LazySmall key={'l' + run} ctx={ctx} />}
    </div>
  );
}

export function Schwa({ ctx }: { ctx: GameCtx }) {
  const [stage, setStage] = useState<'song' | 'lab' | 'game'>('song'), [big, setBig] = useState(false), root = useRef<HTMLDivElement | null>(null);
  useEffect(() => { const f = () => { if (!document.fullscreenElement) setBig(false); }; document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  const toggleBig = () => { const el = root.current; if (!big) { setBig(true); el?.requestFullscreen?.().catch(() => {}); } else { setBig(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } };
  const tab = (s: typeof stage, l: string) => <button className={'dp-stab' + (stage === s ? ' is-on' : '')} onClick={() => { stopSpeech(); setStage(s); }}>{l}</button>;
  return (
    <div ref={root} className={'dp' + (big ? ' is-big' : '')} style={{ padding: 8 }}>
      <div className="dp-stabs">{tab('song', '🎵 1 Party Song')}{tab('lab', '🍌 2 Schwa Spotter')}{tab('game', '🎮 3 Games')}
        <button className="dp-stab dp-bigbtn" onClick={toggleBig}>{big ? '✕ Normal size' : '📺 Big screen'}</button></div>
      {stage === 'song' && <Karaoke onNext={() => setStage('lab')} />}
      {stage === 'lab' && <Spotter onNext={() => setStage('game')} />}
      {stage === 'game' && <Games ctx={ctx} />}
      <style>{CSS + SC_CSS}</style>
    </div>
  );
}
const SC_CSS = `
.sc-stage{background:linear-gradient(160deg,#3a0ca3,#ff006e);transition:filter .2s}
.sc-stage.is-shh{filter:brightness(.55) saturate(.7)}
.sc-stage.is-jump{animation:scJump .5s}
.sc-boom{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:clamp(90px,18vw,240px);font-weight:900;color:#ffd166;text-shadow:0 8px 0 #ff006e,0 0 40px rgba(255,255,255,.6);pointer-events:none;animation:scBoom .9s forwards;z-index:4}
.rd-act{align-self:center;font-size:clamp(20px,3.4vw,34px);font-weight:900;color:#1d3557;background:#fff3c4;padding:6px 20px;border-radius:999px;box-shadow:0 4px 0 rgba(0,0,0,.15);animation:dpPop .3s}
.rd-act.sc-jumpact{background:#ffd166;transform:scale(1.15)}
.dp.is-big .rd-act{font-size:clamp(30px,4.6vw,64px)}
.sc-wbig{font-weight:900;color:#ffd166!important}
.sc-wlazy{font-size:.78em;opacity:.8;font-style:italic}
.dp-line.is-now .dp-w.is-sung.sc-wlazy{color:#c8d1e0!important}
.sc-uh{color:${LAZY_C};font-style:italic}
.sc-card{background:#fff;border-radius:26px;padding:16px 12px;text-align:center;color:#1d3557;min-height:250px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;animation:dpPop .3s}
.sc-card.is-empty{gap:10px}.sc-ninja{font-size:70px}.sc-card.is-empty b{font-size:20px}
.sc-emoji{font-size:60px;line-height:1}
.sc-syls{display:flex;align-items:flex-end;gap:6px;flex-wrap:wrap;justify-content:center}
.sc-syl{display:inline-flex;flex-direction:column;align-items:center;border-radius:14px;padding:6px 10px;font-weight:900;background:#f1f3f8;color:#1d3557;font-size:24px}
.sc-syl.is-big{background:${BIG_C};color:#fff;font-size:42px;padding:8px 16px;box-shadow:0 4px 0 rgba(0,0,0,.2)}
.sc-syl.is-lazy{background:#e9edf3;color:${LAZY_C};font-size:22px;font-style:italic}
.sc-syl i{font-style:normal;font-size:16px}
.sc-card.is-big .sc-syl.is-big{font-size:56px}.dp.is-big .sc-syl.is-big{font-size:64px}
.sc-spell{font-size:18px;letter-spacing:.04em}.sc-spell span{padding:0 2px}.sc-spell .is-lazy{color:${LAZY_C};text-decoration:underline wavy}.sc-spell .is-big{color:${BIG_C};font-weight:900}
.sc-kana{font-size:16px;color:#e63946}.sc-kana small{opacity:.7}
.bb-brief{background:#fff;color:#1d3557;border-radius:22px;padding:14px 18px;display:flex;flex-direction:column;gap:8px;text-align:left;font-size:clamp(16px,2.1vw,21px);max-width:760px;margin:0 auto 12px;box-shadow:0 4px 0 rgba(0,0,0,.12)}
.bb-brief small{display:block;font-size:.78em;opacity:.75;margin-top:2px}.bb-brief .bb-tip{background:#fff3c4;border-radius:12px;padding:6px 10px;font-weight:700}
.dp.is-big .bb-brief{font-size:clamp(20px,2.4vw,30px);max-width:1100px}
.ss-pairs{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;max-width:860px;margin:14px auto 0}
.ss-pair{display:flex}.ss-pair button{flex:1;border:3px solid var(--c);color:#1d3557;background:#fff;border-radius:16px;padding:10px 6px;font:inherit;font-weight:900;font-size:19px;cursor:pointer}
.ss-sub{font-size:17px;opacity:.85}
.bb-tapline{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:12px 0}
.bb-tap{border:3px solid #cfd4e0;background:#fff;border-radius:16px;padding:12px 18px;font:inherit;font-size:clamp(24px,4.2vw,40px);font-weight:800;color:#1d3557;cursor:pointer}
.bb-tap.is-sel{border-color:${LAZY_C};background:#eef1f6}
.bb-tap.is-ans{border-color:#2b9348}.bb-tap.is-bad{border-color:#e63946;background:#fde2e4;animation:dpShake .4s}
@keyframes scJump{0%{transform:translateY(0)}30%{transform:translateY(-14px)}100%{transform:translateY(0)}}
@keyframes scBoom{0%{opacity:0;transform:scale(.4)}25%{opacity:1;transform:scale(1.1)}70%{opacity:1}100%{opacity:0;transform:scale(1.3)}}`;
