// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* 🔊 Dub Phonics (Sounds tab, every grade): /ð/ THE vs /d/ DA, plus /ə/ uh and /ɑː/ ah, and "thuh" vs "thee".
   1) Dub karaoke: a sung dub song (ACE-Step 1.5, scripts/colab/songs/dubphonics.json → public/dubphonics/song.mp3 + song.json)
      with a code-drawn mouth that turns to each sound's shape and colour as it is sung.
   2) Sound Lab: the four mouths, one at a time, with what the tongue and the air do.
   3) Games: "Buzzy or Bouncy?" (they/day, then/den…) and "Thuh or Thee?" (the cat / the apple).
   Mouths are drawn in code on purpose: AI video cannot be trusted to put the tongue between the teeth. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { useSong, SongLoading, useLyricDelay, KaraokeTools } from '../lib/songload';

type Snd = 'th' | 'd' | 'uh' | 'ah';
export const SOUNDS: Record<Snd, { ipa: string; name: string; color: string; bg: string; how: string; air: string; ja: string }> = {
  th: { ipa: '/ð/', name: 'THE — buzzy', color: '#2a9d8f', bg: '#e3f6f2', how: 'Tongue tip OUT, softly between your teeth.', air: 'Air keeps flowing + voice buzzes. Don’t bite!', ja: '舌先を歯の間に。ズーっと息とこえ' },
  d: { ipa: '/d/', name: 'DA — bouncy', color: '#e63946', bg: '#fde8ea', how: 'Tongue tip TAPS the bump behind your top teeth.', air: 'Air stops… then pops! Tongue stays inside.', ja: '舌先は歯のうら。トンとはじく' },
  uh: { ipa: '/ə/', name: 'uh — lazy', color: '#6c757d', bg: '#eef0f2', how: 'Everything relaxed. Tongue in the middle.', air: 'A tiny, lazy sound. Mouth only a little open.', ja: '力をぬいて、小さく「ア」' },
  ah: { ipa: '/ɑː/', name: 'AH — big', color: '#e9a23b', bg: '#fdf1dc', how: 'Jaw drops wide. Tongue low and back.', air: 'Open like at the doctor: “aaah!”', ja: '口を大きく、のどの奥で「アー」' },
};

/* must match the lyrics in scripts/colab/songs/dubphonics.json (without the [section] tags) */
export const LYRICS: { part: string; lines: string[] }[] = [
  { part: 'Intro', lines: ['Listen to the beat... feel the sound...', 'A-ha! A-ha! A-ha!', "Let's break it down!"] },
  { part: 'Verse 1', lines: ['A-ha! A-ha! Uh-HAH!', 'Little uh in the middle, big ah at the back!', 'A-ha! A-ha! A-ha-ha-ha-HA!', 'Put the phonics on the track!'] },
  { part: 'Chorus', lines: ['Stick your tongue out! The-the-the-THE!', 'Let it buzz, let it flow! The-the-the-THE!', 'Not da! Not za! No, no, NO!', 'The is buzzy, let it go!', 'Da-da-da! Tap behind your teeth!', 'The! Da! The! Da! A-HA!'] },
  { part: 'Verse 2', lines: ['Before a consonant, keep it low:', 'The cat! The dog! The bassline, slow!', 'Before a vowel, change the key:', 'Thee apple! Thee echo! Thee energy!', 'Thee-thee-thee-THEE! Now you know!'] },
  { part: 'Bridge', lines: ['Say uh-HAH! Uh-HAH!', 'Say the! The!', 'Say da! Da!', 'STOP!', 'The-the-the! Da-da-da! The-da-the-da-THE!'] },
  { part: 'Chorus', lines: ['Stick your tongue out! The-the-the-THE!', 'Not da! Not za! No, no, NO!', 'The! Da! The! Da! A-HA!'] },
  { part: 'Outro', lines: ['Buzzy the... bouncy da... open a-ha...', 'Phonics in the dub... dub... dub... DUB!'] },
];
const ALIAS: Record<string, string> = { thee: 'the', t: 'the', dah: 'da', duh: 'da', huh: 'hah', phonix: 'phonics', "thea's": 'the', theas: 'the', na: 'not' }; // Whisper spells some sung words differently
const norm = (w: string) => { const n = w.toLowerCase().replace(/[^a-z']/g, ''); return ALIAS[n] || n; };
/** the target sound a sung piece belongs to (null = an ordinary word) */
export function sndOf(raw: string): Snd | null {
  const w = norm(raw);
  if (w === 'the' || w === 'thee') return 'th';
  if (w === 'da' || w === 'dah') return 'd';
  if (w === 'uh' || w === 'a') return 'uh'; // the A of a-HA is the lazy /ə/
  if (w === 'ha' || w === 'ah' || w === 'hah') return 'ah';
  return null;
}
type Tok = { w: string; line: number; s: number };
/* split on spaces AND hyphens so "The-the-the-THE!" lights up piece by piece, as Whisper hears it */
export function buildToks(words: { w: string; s: number }[] | null) {
  const toks: Tok[] = []; let li = 0;
  SUNG.forEach(sec => sec.lines.forEach(l => { l.split(' ').forEach(w => w.split(/(?<=-)/).forEach(p => toks.push({ w: p, line: li, s: -1 }))); li++; }));
  if (words) {
    let k = 0;
    for (const sw of words) { const n = norm(sw.w); if (!n) continue; for (let j = k; j < Math.min(toks.length, k + 5); j++) if (norm(toks[j].w) === n) { toks[j].s = sw.s; k = j + 1; break; } }
    // a word Whisper missed takes the time of the NEXT heard word, so a line never lights up while the last line is still being sung
    for (let i = toks.length - 2; i >= 0; i--) if (toks[i].s < 0) toks[i].s = toks[i + 1].s;
    for (let i = 1; i < toks.length; i++) if (toks[i].s < 0 || toks[i].s < toks[i - 1].s) toks[i].s = toks[i - 1].s;
  }
  const lineStart: number[] = []; toks.forEach(t => { if (lineStart[t.line] == null && t.s >= 0) lineStart[t.line] = t.s; });
  return { toks, lineStart };
}
/* what the song actually sings, word for word (take 1, cut and edited with Renjith; the extra A-has, Ha!s and Dub!s are the singer's) */
export const SUNG: { part: string; lines: string[] }[] = [
  { part: 'Intro', lines: ['Listen to the beat... feel the sound...', 'A-ha! A-ha! Ha! Ha! Ha!', "Let's break it down!"] },
  { part: 'Verse 1', lines: ['A-ha! A-ha! Ooh-ha! Ooh-ha!', 'Little uh in the middle, big ah at the back!', 'A-ha! A-ha! Ha! Ha! Ha! Ha!', 'Put the phonics on the track!'] },
  { part: 'Chorus', lines: LYRICS[2].lines.slice(0, 5) },
  LYRICS[3],
  { part: 'Bridge', lines: ['Say uh-HAH-HAH! Uh-HAH-HAH!', 'Say uh-HAH-HAH! Uh-HAH-HAH!'] },
  { part: 'Outro', lines: ['Buzzy the... bouncy da... open a-ha...', 'Phonics in the dub...', 'Dub! Dub! Dub! Dub! Dub! Dub!'] },
];
const ALL_LINES = SUNG.flatMap(sec => sec.lines.map(l => ({ l, part: sec.part })));

/* ---------- the mouth: side view, teeth, tongue and air, drawn per sound ---------- */
export function Mouth({ snd, t, size = 300, label = true }: { snd: Snd | null; t: number; size?: number; label?: boolean }) {
  const S = snd ? SOUNDS[snd] : null, c = S?.color || '#adb5bd';
  const tap = snd === 'd' ? (Math.sin(t * 9) > 0 ? 1 : 0) : 0;           // d: touch the ridge, then let go
  const jaw = snd === 'ah' ? 30 : snd === 'uh' ? 10 : snd === 'th' ? 7 : 6;
  // tongue: tip (x, y) and the hump (hx, hy)
  const T = snd === 'th' ? { x: 36, y: 106, hx: 118, hy: 110 }
    : snd === 'd' ? (tap ? { x: 82, y: 90, hx: 122, hy: 104 } : { x: 84, y: 112, hx: 125, hy: 114 })
    : snd === 'ah' ? { x: 92, y: 134 + jaw - 30, hx: 150, hy: 128 }
    : { x: 90, y: 118, hx: 128, hy: 113 };
  const lowY = 118 + jaw;
  return (
    <svg viewBox="0 0 250 204" width={size} style={{ maxWidth: '100%', display: 'block', margin: '0 auto', borderRadius: 26, background: S?.bg || '#f1f3f5', transition: 'background .25s' }}>
      {/* head and palate */}
      <path d="M34 40 Q120 6 200 50 L206 96 Q180 86 150 84 Q120 82 96 86 L80 90 Q66 70 34 40Z" fill="#f2c9a0" />
      <path d="M80 92 Q86 84 96 86 Q130 80 168 88 Q190 94 200 104" fill="none" stroke="#b5654a" strokeWidth="5" strokeLinecap="round" />
      <circle cx="86" cy="88" r="4" fill={snd === 'd' ? c : '#b5654a'} />
      {label && <text x="92" y="76" fontSize="9" fill="#8a4a35">↙ bump behind teeth</text>}
      {/* upper lip + teeth */}
      <path d="M40 78 Q30 84 34 94 L60 96 Q62 86 52 80Z" fill="#e57373" />
      <path d="M56 88 L74 88 L73 104 Q65 108 57 104Z" fill="#fff" stroke="#c9c9c9" strokeWidth="1.5" />
      {/* lower jaw, lip, teeth */}
      <g transform={`translate(0 ${jaw})`}>
        <path d="M36 122 Q40 168 110 176 Q170 178 204 132 L200 112 Q170 124 130 124 Q90 124 70 116Z" fill="#f2c9a0" stroke="#d29b6c" strokeWidth="2" />
        <path d="M34 120 Q28 112 38 106 L60 110 Q62 120 52 124Z" fill="#e57373" />
        <path d="M58 106 Q66 103 73 106 L72 120 L59 120Z" fill="#fff" stroke="#c9c9c9" strokeWidth="1.5" />
      </g>
      {/* tongue */}
      <path d={`M200 ${lowY + 4} Q${T.hx + 34} ${T.hy - 4} ${T.hx} ${T.hy} Q${T.x + 14} ${T.y - 6} ${T.x} ${T.y} Q${T.x + 6} ${T.y + 10} ${T.x + 30} ${lowY + 2} Q150 ${lowY + 8} 200 ${lowY + 4}Z`}
        fill="#ef6f8f" stroke="#c2456a" strokeWidth="2.5" style={{ transition: 'all .12s' }} />
      {/* front teeth on top, so the tongue tip shows between them */}
      <path d="M56 88 L74 88 L73 104 Q65 108 57 104Z" fill="#fff" stroke="#c9c9c9" strokeWidth="1.5" opacity={snd === 'th' ? .95 : 1} />
      <g transform={`translate(0 ${jaw})`}><path d="M58 106 Q66 103 73 106 L72 120 L59 120Z" fill="#fff" stroke="#c9c9c9" strokeWidth="1.5" /></g>
      {/* air */}
      {snd === 'th' && [0, 1, 2].map(i => <path key={i} d={`M34 ${100 + i * 6} q-8 -2 -16 0 t-16 0`} fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeDasharray="6 6" strokeDashoffset={-t * 40 - i * 4} opacity=".85" />)}
      {snd === 'd' && !tap && <text x="6" y="112" fontSize="20" fill={c} fontWeight="900">pop!</text>}
      {snd === 'd' && tap && <text x="96" y="104" fontSize="13" fill={c} fontWeight="900">tap!</text>}
      {snd === 'ah' && <text x="4" y="172" fontSize="20" fill={c} fontWeight="900">aaah</text>}
      {/* voice buzz in the throat: every one of these four sounds is voiced */}
      {snd && <path d={`M214 ${150} l4 -6 l4 6 l4 -6 l4 6 l4 -6`} fill="none" stroke={c} strokeWidth="3" transform={`translate(${Math.sin(t * 30) * 1.5} 0)`} />}
      {snd && label && <text x="203" y="168" fontSize="9" fill={c} fontWeight="700">voice on</text>}
      {S && label && <text x="125" y="198" fontSize="15" textAnchor="middle" fill={c} fontWeight="900">{S.ipa} {S.name}</text>}
    </svg>
  );
}
function useTicker(on = true) {
  const [t, setT] = useState(0);
  useEffect(() => { if (!on) return; let raf = 0; const s = performance.now(); const f = (n: number) => { setT((n - s) / 1000); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [on]);
  return t;
}

/* ---------- 1) Dub karaoke ---------- */
function Karaoke({ onNext }: { onNext: () => void }) {
  const audio = useRef<HTMLAudioElement | null>(null), lyric = useLyricDelay();
  const [words, setWords] = useState<any[] | null>(null), [ok, setOk] = useState(true), [playing, setPlaying] = useState(false), [t, setT] = useState(0);
  const tick = useTicker(), song = useSong('/dubphonics/song.mp3');
  useEffect(() => { fetch('/dubphonics/song.json').then(r => r.ok ? r.json() : null).then(setWords).catch(() => setWords(null)); }, []);
  useEffect(() => { let raf = 0; const f = () => { if (audio.current) setT(Math.max(0, audio.current.currentTime - lyric.ref.current)); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []);
  useEffect(() => () => { audio.current?.pause(); }, []);
  const { toks, lineStart } = useMemo(() => buildToks(words), [words]);
  let cur = -1; lineStart.forEach((s, i) => { if (s != null && t >= s - .05) cur = i; });
  if (!playing && t === 0) cur = -1;
  const show = Math.max(0, cur), sec = ALL_LINES[show];
  // the sound to show = the last target sound sung in the last 1.2 s
  let snd: Snd | null = null;
  for (const x of toks) { if (x.s >= 0 && x.s <= t && t - x.s < 1.2) { const s = sndOf(x.w); if (s) snd = s; } }
  if (!playing) snd = null;
  const stop = norm(ALL_LINES[show]?.l || '') === 'stop' && playing;
  const dur = audio.current && isFinite(audio.current.duration) ? audio.current.duration : 0;
  const seek = (x: number) => { const a = audio.current; if (!a) return; a.currentTime = Math.max(0, Math.min(dur || 0, x)); setT(a.currentTime); };
  const fmt = (x: number) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
  const toggle = () => { const a = audio.current; if (!a || !song.url) return; if (a.paused) a.play().then(() => setPlaying(true)).catch(() => setOk(false)); else { a.pause(); setPlaying(false); } };
  const Line = ({ i, big }: { i: number; big: boolean }) => (
    <div className={'dp-line' + (big ? ' is-now' : '')} onClick={() => lineStart[i] != null && seek(lineStart[i] - .1)} title="Tap to sing this line">
      {toks.filter(x => x.line === i).map((x, j) => {
        const s = sndOf(x.w), sung = big && playing && x.s >= 0 && t >= x.s;
        return <span key={j} className={'dp-w' + (sung ? ' is-sung' : '') + (s ? ' is-k' : '') + (x.w.endsWith('-') ? ' is-joined' : '')} style={s ? { ['--c' as any]: SOUNDS[s].color } : undefined}>{x.w}</span>;
      })}
    </div>
  );
  return (
    <div className={'dp-stage' + (stop ? ' is-stop' : '')} style={{ background: snd ? SOUNDS[snd].bg : undefined }}>
      {!song.url && <SongLoading pct={song.pct} failed={song.failed} retry={song.retry} icon="🎧" />}
      <audio ref={audio} src={song.url || undefined} preload="auto" onLoadedMetadata={() => setT(0)} onEnded={() => { setPlaying(false); setT(0); }} onError={() => setOk(false)} />
      <div className="dp-top">
        <span className="dp-part">{cur < 0 ? '🎧 Dub Phonics' : sec.part}</span>
        <div className="dp-legend">{(Object.keys(SOUNDS) as Snd[]).map(k => <span key={k} style={{ background: SOUNDS[k].color, opacity: snd && snd !== k ? .35 : 1 }}>{SOUNDS[k].ipa}</span>)}</div>
      </div>
      <div className="dp-body">
        <div className={'dp-mouth' + (snd ? ' is-on' : '')}><Mouth snd={snd} t={tick} size={260} /></div>
        <div className="dp-lyrics">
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
        <button className="dp-next" onClick={() => { audio.current?.pause(); setPlaying(false); onNext(); }}>👄 Sound Lab →</button>
      </div>
      {!ok && song.url && <p style={{ textAlign: 'center', opacity: .7 }}>Tap ▶ to play the song.</p>}
      {stop && <div className="dp-freeze">✋ FREEZE!</div>}
    </div>
  );
}

/* ---------- 2) Sound Lab ---------- */
function Lab({ onNext }: { onNext: () => void }) {
  const [snd, setSnd] = useState<Snd>('th'), t = useTicker(), S = SOUNDS[snd];
  const ex: Record<Snd, string> = { th: 'the', d: 'da', uh: 'uh', ah: 'ah' };
  return (
    <div className="dp-lab">
      <div className="dp-tabs">{(Object.keys(SOUNDS) as Snd[]).map(k => <button key={k} className={'dp-tab' + (k === snd ? ' is-on' : '')} style={{ ['--c' as any]: SOUNDS[k].color }} onClick={() => { setSnd(k); say(ex[k]); }}>{SOUNDS[k].ipa} {SOUNDS[k].name}</button>)}</div>
      <div className="dp-labcard" style={{ background: S.bg, borderColor: S.color }}>
        <Mouth snd={snd} t={t} size={320} />
        <div className="dp-how">
          <h3 style={{ color: S.color }}>{S.ipa} {S.name}</h3>
          <p>👅 {S.how}</p><p>💨 {S.air}</p><p className="dp-ja">{S.ja}</p>
          <button className="dp-pill" onClick={() => say(ex[snd])}>🔊 Hear “{ex[snd]}”</button>
        </div>
      </div>
      <div className="dp-vs">
        <div><Mouth snd="th" t={t} size={170} label={false} /><b style={{ color: SOUNDS.th.color }}>THE: tongue OUT, air flows</b></div>
        <div className="dp-vsx">VS</div>
        <div><Mouth snd="d" t={t} size={170} label={false} /><b style={{ color: SOUNDS.d.color }}>DA: tongue IN, tap + pop</b></div>
      </div>
      <div style={{ textAlign: 'center', marginTop: 16 }}><button className="dp-go" onClick={onNext}><span>🎮</span> Play: Buzzy or Bouncy? <span>→</span></button></div>
    </div>
  );
}

/* ---------- 3) Games ---------- */
export const PAIRS: [string, string][] = [['they', 'day'], ['then', 'den'], ['though', 'dough'], ['there', 'dare'], ['those', 'doze'], ['breathe', 'breed'], ['than', 'Dan'], ['lather', 'ladder']];
export const NOUNS: [string, boolean][] = [['cat', false], ['dog', false], ['bus', false], ['moon', false], ['teacher', false], ['ball', false], ['apple', true], ['egg', true], ['orange', true], ['umbrella', true], ['elephant', true], ['ice cream', true]];
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - .5);
function Games({ ctx }: { ctx: GameCtx }) {
  const [mode, setMode] = useState<'bb' | 'tt'>('bb'), [run, setRun] = useState(0);
  return (
    <div>
      <div className="dp-tabs">
        <button className={'dp-tab' + (mode === 'bb' ? ' is-on' : '')} style={{ ['--c' as any]: '#2a9d8f' }} onClick={() => { setMode('bb'); setRun(r => r + 1); }}>🟢🔴 Buzzy or Bouncy?</button>
        <button className={'dp-tab' + (mode === 'tt' ? ' is-on' : '')} style={{ ['--c' as any]: '#6c757d' }} onClick={() => { setMode('tt'); setRun(r => r + 1); }}>🐱🍎 Thuh or Thee?</button>
      </div>
      {mode === 'bb' ? <BuzzyBouncy key={'b' + run} ctx={ctx} /> : <ThuhThee key={'t' + run} ctx={ctx} />}
    </div>
  );
}
function Streak({ n }: { n: number }) {
  if (n < 3) return null;
  return <div className="dp-streak">{n >= 5 ? '🔥🔥 ' : '🔥 '}{n} in a row!{n >= 5 ? ' DUB MASTER!' : ''}</div>;
}
function Done({ score, n, title, again, ctx }: any) {
  useEffect(() => { if (score >= n - 1) sfx.win(); }, []);
  return (
    <div className="dp-done">
      <div style={{ fontSize: 60 }}>{score >= n - 1 ? '🎧🏆' : '🎧'}</div>
      <h2>{score} / {n}</h2>
      <p>{score >= n - 1 ? 'Dub master! The sound system is yours!' : 'Nice try! Play again and beat your score!'}</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <button className="dp-pill" onClick={again}>🔁 Again</button>
        <button className="dp-pill" onClick={() => ctx.finish(score, n, { title })}>✅ Finish</button>
      </div>
    </div>
  );
}
function BuzzyBouncy({ ctx }: { ctx: GameCtx }) {
  const N = 10;
  const [rounds, setRounds] = useState(() => shuffle(PAIRS).flatMap(p => [p[0], p[1]]).sort(() => Math.random() - .5).slice(0, N));
  const [i, setI] = useState(0), [score, setScore] = useState(0), [streak, setStreak] = useState(0), [pick, setPick] = useState<Snd | null>(null);
  const t = useTicker(), w = rounds[i], ans: Snd | null = w ? (w.includes('th') ? 'th' : 'd') : null;
  useEffect(() => { if (w) setTimeout(() => say(w), 350); }, [i]);
  if (!w) return <Done score={score} n={N} title="Buzzy or Bouncy?" ctx={ctx} again={() => { setRounds(shuffle(PAIRS).flatMap(p => [p[0], p[1]]).sort(() => Math.random() - .5).slice(0, N)); setI(0); setScore(0); setStreak(0); }} />;
  const choose = (s: Snd) => {
    if (pick) return; setPick(s); const ok = s === ans; ctx.record(w, ok);
    if (ok) { setScore(x => x + 1); setStreak(x => x + 1); sfx.good(); } else { setStreak(0); sfx.bad(); }
    setTimeout(() => { setPick(null); setI(n => n + 1); }, ok ? 1000 : 2000);
  };
  return (
    <div className="dp-game">
      <div className="dp-count">{i + 1} / {N} · ⭐ {score}</div>
      <Streak n={streak} />
      <button className="dp-listen" onClick={() => say(w)}>🔊 Listen again</button>
      {pick && <div className="dp-reveal" style={{ color: SOUNDS[ans!].color }}>“{w}” → {SOUNDS[ans!].ipa} {ans === 'th' ? 'tongue OUT' : 'tongue TAP'}</div>}
      <div className="dp-choices">
        {(['th', 'd'] as Snd[]).map(s => (
          <button key={s} className={'dp-choice' + (pick && s === ans ? ' is-right' : '') + (pick === s && s !== ans ? ' is-wrong' : '')} style={{ ['--c' as any]: SOUNDS[s].color, background: SOUNDS[s].bg }} onClick={() => choose(s)}>
            <Mouth snd={s} t={t} size={180} label={false} />
            <b>{s === 'th' ? '🟢 BUZZY (th)' : '🔴 BOUNCY (d)'}</b>
          </button>
        ))}
      </div>
    </div>
  );
}
function ThuhThee({ ctx }: { ctx: GameCtx }) {
  const N = 10;
  const [rounds, setRounds] = useState(() => shuffle(NOUNS).slice(0, N));
  const [i, setI] = useState(0), [score, setScore] = useState(0), [streak, setStreak] = useState(0), [pick, setPick] = useState<string | null>(null);
  const r = rounds[i];
  if (!r) return <Done score={score} n={N} title="Thuh or Thee?" ctx={ctx} again={() => { setRounds(shuffle(NOUNS).slice(0, N)); setI(0); setScore(0); setStreak(0); }} />;
  const [noun, vowel] = r, ans = vowel ? 'thee' : 'thuh';
  const choose = (c: string) => {
    if (pick) return; setPick(c); const ok = c === ans; ctx.record('the ' + noun, ok);
    if (ok) { setScore(x => x + 1); setStreak(x => x + 1); sfx.good(); } else { setStreak(0); sfx.bad(); }
    say('the ' + noun);
    setTimeout(() => { setPick(null); setI(n => n + 1); }, ok ? 1300 : 2300);
  };
  return (
    <div className="dp-game">
      <div className="dp-count">{i + 1} / {N} · ⭐ {score}</div>
      <Streak n={streak} />
      <div className="dp-noun">the <b>{noun}</b></div>
      <div className="dp-hint">{pick ? (vowel ? `“${noun}” starts with a vowel sound → thee` : `“${noun}” starts with a consonant sound → thuh`) : 'Vowel sound next? → thee. Consonant? → thuh.'}</div>
      <div className="dp-choices">
        {['thuh', 'thee'].map(c => (
          <button key={c} className={'dp-choice small' + (pick && c === ans ? ' is-right' : '') + (pick === c && c !== ans ? ' is-wrong' : '')} style={{ ['--c' as any]: c === 'thuh' ? '#6c757d' : '#2a9d8f', background: c === 'thuh' ? '#eef0f2' : '#e3f6f2' }} onClick={() => choose(c)}>
            <span style={{ fontSize: 40, fontWeight: 900 }}>{c}</span><small>{c === 'thuh' ? '/ðə/ + consonant' : '/ðiː/ + vowel'}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

export function DubPhonics({ ctx }: { ctx: GameCtx }) {
  const [stage, setStage] = useState<'song' | 'lab' | 'game'>('song'), [big, setBig] = useState(false), root = useRef<HTMLDivElement | null>(null);
  useEffect(() => { const f = () => { if (!document.fullscreenElement) setBig(false); }; document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  const toggleBig = () => { const el = root.current; if (!big) { setBig(true); el?.requestFullscreen?.().catch(() => {}); } else { setBig(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } };
  const tab = (s: typeof stage, l: string) => <button className={'dp-stab' + (stage === s ? ' is-on' : '')} onClick={() => { stopSpeech(); setStage(s); }}>{l}</button>;
  return (
    <div ref={root} className={'dp' + (big ? ' is-big' : '')} style={{ padding: 8 }}>
      <div className="dp-stabs">{tab('song', '🎧 1 Dub Song')}{tab('lab', '👄 2 Sound Lab')}{tab('game', '🎮 3 Games')}
        <button className="dp-stab dp-bigbtn" onClick={toggleBig}>{big ? '✕ Normal size' : '📺 Big screen'}</button></div>
      {stage === 'song' && <Karaoke onNext={() => setStage('lab')} />}
      {stage === 'lab' && <Lab onNext={() => setStage('game')} />}
      {stage === 'game' && <Games ctx={ctx} />}
      <style>{CSS}</style>
    </div>
  );
}
export const CSS = `
.dp{font-family:inherit;color:#1d3557}
.dp-stabs,.dp-tabs{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:12px}
.dp-stab{padding:9px 16px;border-radius:999px;border:none;font:inherit;font-weight:800;font-size:16px;background:#e9eef6;color:#1d3557;cursor:pointer}.dp-stab.is-on{background:#1d3557;color:#fff}
.dp-tab{padding:9px 16px;border-radius:999px;border:3px solid var(--c);font:inherit;font-weight:800;font-size:15px;background:#fff;color:var(--c);cursor:pointer}.dp-tab.is-on{background:var(--c);color:#fff}
.dp-stage{position:relative;max-width:900px;margin:0 auto;border-radius:28px;padding:16px;background:linear-gradient(160deg,#1b2a3a,#24364a);transition:background .25s;box-shadow:0 10px 30px rgba(29,53,87,.18);overflow:hidden}
.dp-stage:not([style*="background"]) .dp-line{color:#fff}
.dp-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.dp-part{font-weight:900;font-size:14px;letter-spacing:.08em;text-transform:uppercase;background:#fff;color:#1d3557;padding:6px 14px;border-radius:999px}
.dp-legend{display:flex;gap:6px}.dp-legend span{color:#fff;font-weight:900;font-size:15px;padding:5px 11px;border-radius:999px;transition:opacity .2s}
.dp-body{display:grid;grid-template-columns:270px 1fr;gap:14px;align-items:center;margin:14px 0}@media(max-width:720px){.dp-body{grid-template-columns:1fr}}
.dp-mouth{transition:transform .15s}.dp-mouth.is-on{animation:dpBob .37s infinite alternate}
.dp-lyrics{min-height:200px;display:flex;flex-direction:column;justify-content:center;gap:10px;text-align:center}
.dp-line{font-size:clamp(15px,2.3vw,20px);font-weight:700;opacity:.4;transition:all .3s}
.dp-line.is-now{font-size:clamp(24px,4.2vw,38px);opacity:1;line-height:1.35}
.dp-w{display:inline-block;margin:0 .13em;transition:transform .12s,color .12s}.dp-w.is-joined{margin-right:0}
.dp-line.is-now .dp-w{opacity:.45}.dp-line.is-now .dp-w.is-sung{opacity:1;transform:translateY(-2px)}
.dp-w.is-k{color:var(--c);font-weight:900}
.dp-line.is-now .dp-w.is-k.is-sung{background:var(--c);color:#fff;padding:0 .22em;border-radius:12px;animation:dpPop .3s}
.dp-controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.dp-play{width:64px;height:64px;flex:none;border-radius:50%;border:none;font-size:24px;color:#fff;background:#2a9d8f;box-shadow:0 6px 0 #1e7268;cursor:pointer}.dp-play:active{transform:translateY(4px);box-shadow:0 2px 0 #1e7268}.dp-play.is-on{background:#e63946;box-shadow:0 6px 0 #a3202b}
.dp-round{flex:none;width:52px;height:52px;border-radius:50%;border:none;background:#fff;color:#1d3557;font-size:20px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;box-shadow:0 3px 0 rgba(0,0,0,.18)}.dp-round small{font-size:10px;font-weight:800}.dp-round:active{transform:translateY(3px);box-shadow:none}
.dp-seek{flex:1;min-width:80px;height:26px;-webkit-appearance:none;appearance:none;background:transparent;cursor:pointer}
.dp-seek::-webkit-slider-runnable-track{height:12px;border-radius:9px;background:linear-gradient(90deg,#2a9d8f,#e9a23b,#e63946) 0/var(--p) 100% no-repeat,rgba(255,255,255,.35)}
.dp-seek::-moz-range-track{height:12px;border-radius:9px;background:rgba(255,255,255,.35)}.dp-seek::-moz-range-progress{height:12px;border-radius:9px;background:linear-gradient(90deg,#2a9d8f,#e9a23b,#e63946)}
.dp-seek::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-7px;border-radius:50%;background:#fff;border:4px solid #1d3557;box-shadow:0 2px 6px rgba(0,0,0,.3)}
.dp-seek::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:#fff;border:4px solid #1d3557}
.dp-clock{flex:none;font-weight:800;font-size:14px;color:#fff;background:rgba(0,0,0,.25);padding:4px 10px;border-radius:999px;font-variant-numeric:tabular-nums}
.dp-line{cursor:pointer}.dp-bigbtn{background:#fff3c4}
.dp.is-big{position:fixed;inset:0;z-index:9999;overflow:auto;background:#eef4ff;padding:14px!important}
.dp.is-big .dp-stage,.dp.is-big .dp-lab,.dp.is-big .dp-game{max-width:none}
.dp.is-big .dp-stage{min-height:calc(100vh - 90px);display:flex;flex-direction:column}
.dp.is-big .dp-body{flex:1;grid-template-columns:minmax(300px,34vw) 1fr}
.dp.is-big .dp-mouth svg{width:100%!important}
.dp.is-big .dp-line{font-size:clamp(20px,2.6vw,36px)}.dp.is-big .dp-line.is-now{font-size:clamp(36px,5.4vw,84px)}
.dp.is-big .dp-play{width:84px;height:84px;font-size:32px}.dp.is-big .dp-round{width:64px;height:64px;font-size:24px}.dp.is-big .dp-clock{font-size:18px}
.dp.is-big .dp-part{font-size:18px}.dp.is-big .dp-legend span{font-size:22px;padding:8px 16px}
.dp-next,.dp-pill{padding:10px 18px;border-radius:999px;border:none;font:inherit;font-weight:800;font-size:15px;background:#fff;color:#1d3557;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.15)}
.dp-freeze{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:clamp(40px,9vw,90px);font-weight:900;color:#fff;background:rgba(230,57,70,.85);animation:dpPop .3s}
.dp-lab{max-width:900px;margin:0 auto}
.dp-labcard{display:grid;grid-template-columns:330px 1fr;gap:16px;align-items:center;border:4px solid;border-radius:28px;padding:16px;transition:background .25s}@media(max-width:720px){.dp-labcard{grid-template-columns:1fr}}
.dp-how h3{font-size:28px;margin:0 0 8px}.dp-how p{font-size:18px;margin:6px 0}.dp-ja{opacity:.75;font-size:15px!important}
.dp-vs{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:16px;flex-wrap:wrap;text-align:center}.dp-vs b{display:block;margin-top:6px}.dp-vsx{font-size:34px;font-weight:900;color:#e9a23b}
.dp-go{display:inline-flex;align-items:center;gap:12px;padding:16px 30px;border:none;border-radius:999px;font-family:inherit;font-weight:800;font-size:22px;color:#fff;cursor:pointer;background:linear-gradient(90deg,#2a9d8f,#e9a23b,#e63946);box-shadow:0 7px 0 #8a2a33}.dp-go:active{transform:translateY(5px);box-shadow:0 2px 0 #8a2a33}.dp-go span{font-size:26px}
.dp-game{text-align:center;max-width:760px;margin:0 auto}.dp-count{font-size:15px;opacity:.75}
.dp-streak{display:inline-block;margin:6px 0;padding:6px 16px;border-radius:999px;background:#fff3c4;font-weight:900;animation:dpPop .3s}
.dp-listen{margin:10px;padding:14px 26px;border-radius:999px;border:none;font:inherit;font-weight:900;font-size:22px;background:#1d3557;color:#fff;cursor:pointer}
.dp-reveal{font-size:24px;font-weight:900;margin:6px 0}
.dp-choices{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:10px}
.dp-choice{border:4px solid var(--c);border-radius:24px;padding:12px;cursor:pointer;font:inherit;color:var(--c);display:flex;flex-direction:column;align-items:center;gap:6px;transition:transform .12s}
.dp-choice b{font-size:20px}.dp-choice:hover{transform:translateY(-3px)}.dp-choice.small{padding:22px}
.dp-choice.is-right{box-shadow:0 0 0 6px #2a9d8f;animation:dpPop .3s}.dp-choice.is-wrong{animation:dpShake .3s;opacity:.6}
.dp-noun{font-size:clamp(34px,6vw,56px);margin:10px 0 4px}.dp-noun b{color:#e9a23b}.dp-hint{font-size:16px;min-height:22px;opacity:.85}
.dp-done{text-align:center}.dp-done h2{font-size:40px;margin:4px 0}
@keyframes dpPop{0%{transform:scale(.8)}70%{transform:scale(1.12)}100%{transform:scale(1)}}
@keyframes dpBob{from{transform:translateY(0)}to{transform:translateY(-6px)}}
@keyframes dpShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}`;
