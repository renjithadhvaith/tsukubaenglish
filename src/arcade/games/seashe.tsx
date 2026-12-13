// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* 😁🎺 See or She? (Sounds tab, every grade): Renjith's s vs sh reggae chant. Japanese し sits between the two,
   so kids say "she" for "see". Cue: 😁 SMILE for S (thin, cool air) vs 🎺 TRUMPET lips for SH (wide, warm air).
   1) Reggae karaoke (ACE-Step 1.5, scripts/colab/songs/seashe.json → public/seashe/song*.mp3 + json)
      with a side-view mouth + front-view lips per sound, and big action badges (🧊 FREEZE on "Show me SSS!").
   2) Sound Lab: the two mouths, the finger air check, the word pairs with gestures.
   3) Games: "Smile or Trumpet?" (see/she, sip/ship, sign/shine…) and "Dub Freeze" (teacher calls, class freezes in the pose).
   Mouths are drawn in code on purpose: AI video cannot be trusted to place the tongue. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { CSS } from './dubphonics';
import { useSong, SongLoading, loadSong, useLyricDelay, KaraokeTools } from '../lib/songload';

export type Snd = 's' | 'sh';
export const SOUNDS: Record<Snd, { ipa: string; name: string; cue: string; color: string; bg: string; how: string; air: string; ja: string; ex: string }> = {
  s: { ipa: '/s/', name: 'SSS — smile', cue: '😁 SMILE', color: '#3a86ff', bg: '#e4efff', how: 'Smile wide, teeth almost closed. Tongue tip UP near the bump behind your top teeth.', air: 'A thin, COOL stream of air — like a snake: sss!', ja: 'ニコッと歯をとじて、舌先は上の歯のうら近く。細くつめたい息', ex: 'see' },
  sh: { ipa: '/ʃ/', name: 'SHH — trumpet', cue: '🎺 TRUMPET', color: '#f77f00', bg: '#fff0e0', how: 'Push your lips out round, like a trumpet. Tongue pulls BACK a little and gets wide.', air: 'A wide, WARM puff of air — like “shh, quiet!”', ja: 'くちびるを前にまるく。舌は少しうしろで広く。広くあたたかい息', ex: 'she' },
};
/* the word pairs of verse 2 and the games, with a gesture for each word */
export const PAIRS: { s: string; sh: string; gs: string; gsh: string }[] = [
  { s: 'see', sh: 'she', gs: '👀', gsh: '👧' },
  { s: 'seat', sh: 'sheet', gs: '🪑', gsh: '📄' },
  { s: 'sip', sh: 'ship', gs: '🥤', gsh: '🚢' },
  { s: 'sell', sh: 'shell', gs: '🪙', gsh: '🐚' },
  { s: 'sign', sh: 'shine', gs: '✍️', gsh: '✨' },
  { s: 'sort', sh: 'short', gs: '🗂️', gsh: '📏' },
  { s: 'save', sh: 'shave', gs: '💾', gsh: '🪒' },
  { s: 'sigh', sh: 'shy', gs: '😮‍💨', gsh: '🙈' },
];

type Sec = { part: string; lines: string[] };
/* must match the lyrics in scripts/colab/songs/seashe.json (without the [section] tags) */
export const LYRICS: Sec[] = [
  { part: 'Intro', lines: ['Aha! Riddim time! Smile wide!', 'Sss! Sss! Sss!', 'Round lips! Quiet!', 'Shhh! Shhh! Shhh!'] },
  { part: 'Verse 1', lines: ['Sss-sss-SEE! Sss-sss-SEE!', 'See... see... see...', 'Shh-shh-SHE! Shh-shh-SHE!', 'She... she... she...'] },
  { part: 'Chorus', lines: ['She can see!', 'Can she see?', 'Yes! She sees!', 'Sss-see, shh-she, dub-a-dub-a-dub!', 'Woy!'] },
  { part: 'Word swap', lines: ['Sss-seat! Shh-sheet!', 'Sss-sip! Shh-ship!', 'Sss-sell! Shh-shell!', 'Sss-sign! Shh-shine!'] },
  { part: 'Dub Freeze', lines: ['Show me SSS!', 'Show me SHH!', 'SHE! SHE!', 'SEE! SEE!', 'Dub-a-dub-a-dub! WOY!'] },
  { part: 'Chorus', lines: ['She can see!', 'Can she see?', 'Yes! She sees!', 'Sss-see, shh-she, dub-a-dub-a-dub!', 'Woy!'] },
  { part: 'Outro', lines: ['Sss-see... see... see...', 'Shh-she... she... she...', 'BOOM!'] },
];
/* what take 3 (seed 42, Renjith's pick) actually sings: the Dub Freeze comes twice. Where Whisper mis-heard
   the hissy S/SH parts, the lines show the intended sound so kids never read a wrong one */
const SUNG_3: Sec[] = [
  { part: 'Intro', lines: ['Aha! Riddim time! Smile wide!', 'Sss-see... see... Sss-shh!', 'Round lips! Quiet!', 'Shh-shh-SHH!'] },
  { part: 'Verse 1', lines: ['Sss-see... see... see...', 'Sss-see... see... Sss-see... see...', 'Shh-she... she... Shh-she... Shh-she...', 'She... she...'] },
  { part: 'Chorus', lines: ['She can see!', 'Can she see?', 'Yes! She sees!', 'See... dub-a-dub-a-dub! Woy!'] },
  { part: 'Word swap', lines: ['Sss-seat! Shh-sheet!', 'Sss-sip! Shh-ship!', 'Sss-sell! Shh-shell!', 'Sss-sign! Shh-shine! Shine! Shine!'] },
  { part: 'Dub Freeze', lines: ['Show me SSS!', 'Show me SHH!', 'SHE! SHE! SEE!', 'Dub-a-dub-a-dub! WOY!'] },
  { part: 'Dub Freeze again', lines: ['Show me SSS!', 'Show me SHH!', 'SHE! SHE! SEE!', 'Dub-a-dub-a-dub! WOY!'] },
  { part: 'Chorus', lines: ['She can see!', 'Can she see?', 'Yes! She sees!', 'See... shh... dub-a-dub-a-dub! Woy!'] },
  { part: 'Outro', lines: ['See... see... see...', 'Shh... see... see... shh...', 'BOOM!'] },
];
/* line start times for take 3, read from the clear words around each line (Whisper loses its place in long sss/shh runs) */
const AT_3 = [0, 5.54, 8.82, 10.7, 12.76, 15.5, 18.74, 22.84, 23.56, 25.56, 28.7, 31.7, 37.16, 40.4, 43.12, 44.34,
  50.1, 53.58, 55.98, 58.5, 61.24, 64.42, 67.8, 71.72, 74.12, 77.34, 80.64, 83.0, 88.74, 91.88, 99.92];
export const SONGS: { id: string; name: string; src: string; words: string; sung: Sec[]; at?: number[] }[] = [
  { id: '3', name: 'Song', src: '/seashe/song.mp3', words: '/seashe/song.json', sung: SUNG_3, at: AT_3 },
];
const linesOf = (sung: Sec[]) => sung.flatMap(sec => sec.lines.map(l => ({ l, part: sec.part })));

/* the action to do on a line (shown as a big badge, never sung) */
export function actionOf(line: string): string | null {
  const l = line.toLowerCase();
  if (/show me sss/.test(l)) return '🧊 FREEZE: 😁 SMILE!';
  if (/show me shh/.test(l)) return '🧊 FREEZE: 🎺 TRUMPET!';
  if (/^she! she/.test(l)) return '🎺 SHE! · 😁 SEE!';
  if (/^see! see/.test(l)) return '😁 pose + shout SEE!';
  if (/woy/.test(l)) return '🙌 Hands up — WOY!';
  if (/seat/.test(l)) return '🪑 seat · 📄 sheet';
  if (/sip/.test(l)) return '🥤 sip · 🚢 ship';
  if (/sell/.test(l)) return '🪙 sell · 🐚 shell';
  if (/sign/.test(l)) return '✍️ sign · ✨ shine';
  if (/she can see|can she see|she sees/.test(l)) return '🎺 she → 😁 see';
  if (/smile|^sss|^see/.test(l)) return '😁 Smile wide!';
  if (/round lips|^shh|^she/.test(l)) return '🎺 Trumpet lips!';
  if (/boom/.test(l)) return '💥 BOOM-CRASH!';
  return null;
}
export const isFreeze = (line: string) => /show me/i.test(line);

const ALIAS: Record<string, string> = { ss: 'sss', s: 'sss', sssss: 'sss', ssss: 'sss', shh: 'shh', sh: 'shh', shhh: 'shh', shhhh: 'shh', sea: 'see', c: 'see', woah: 'woy', whoa: 'woy', woi: 'woy', boy: 'woy', wow: 'woy', why: 'woy', dubba: 'dub' };
const norm = (w: string) => { const n = w.toLowerCase().replace(/[^a-z']/g, ''); return ALIAS[n] || n; };
/** the target sound of a sung piece (null = an ordinary word) */
export function sndOf(raw: string): Snd | null {
  const w = norm(raw);
  if (w === 'shh' || /^sh/.test(w)) return 'sh';
  if (w === 'sss' || /^s[^h]/.test(w) || w === 'see') return 's';
  return null;
}
type Tok = { w: string; line: number; s: number };
export function buildToks(words: { w: string; s: number }[] | null, sung: Sec[] = SONGS[0].sung, at?: number[]) {
  const toks: Tok[] = []; let li = 0;
  sung.forEach(sec => sec.lines.forEach(l => { l.split(' ').forEach(w => w.split(/(?<=-)/).forEach(p => toks.push({ w: p, line: li, s: -1 }))); li++; }));
  if (at) {
    // pinned line starts: match Whisper's words only inside each line's own window, then spread the rest evenly
    const nLines = li;
    for (let i = 0; i < nLines; i++) {
      const a = at[i], b = i + 1 < nLines ? at[i + 1] : a + 4, lt = toks.filter(t => t.line === i);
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

/* ---------- the mouth: side view (tongue, teeth, air) ---------- */
export function Mouth({ snd, t, size = 300, label = true }: { snd: Snd | null; t: number; size?: number; label?: boolean }) {
  const S = snd ? SOUNDS[snd] : null, c = S?.color || '#adb5bd';
  const jaw = snd === 's' ? 3 : snd === 'sh' ? 6 : 8;
  // s: tip up near the bump (small gap); sh: tip lower and further back, the blade bunched up behind the bump
  const T = snd === 's' ? { x: 80, y: 95, hx: 122, hy: 108 } : snd === 'sh' ? { x: 90, y: 99, hx: 116, hy: 92 } : { x: 90, y: 116, hx: 128, hy: 111 };
  const lowY = 118 + jaw;
  return (
    <svg viewBox="0 0 250 204" width={size} style={{ maxWidth: '100%', display: 'block', margin: '0 auto', borderRadius: 26, background: S?.bg || '#f1f3f5', transition: 'background .25s' }}>
      <path d="M34 40 Q120 6 200 50 L206 96 Q180 86 150 84 Q120 82 96 86 L80 90 Q66 70 34 40Z" fill="#f2c9a0" />
      <path d="M40 40 Q22 50 18 62 Q26 68 40 66Z" fill="#e8b88f" />
      <path d="M80 92 Q86 84 96 86 Q130 80 168 88 Q190 94 200 104" fill="none" stroke="#b5654a" strokeWidth="5" strokeLinecap="round" />
      <circle cx="86" cy="88" r="4" fill={snd === 's' ? c : '#b5654a'} />
      {label && <text x="92" y="76" fontSize="9" fill="#8a4a35">↙ bump behind teeth</text>}
      <path d="M56 88 L74 88 L73 104 Q65 108 57 104Z" fill="#fff" stroke="#c9c9c9" strokeWidth="1.5" />
      <g transform={`translate(0 ${jaw})`}>
        <path d="M36 122 Q40 168 110 176 Q170 178 204 132 L200 112 Q170 124 130 124 Q90 124 70 116Z" fill="#f2c9a0" stroke="#d29b6c" strokeWidth="2" />
        <path d="M58 104 Q66 101 73 104 L72 118 L59 118Z" fill="#fff" stroke="#c9c9c9" strokeWidth="1.5" />
      </g>
      <path d={`M200 ${lowY + 4} Q${T.hx + 34} ${T.hy - 4} ${T.hx} ${T.hy} Q${T.x + 14} ${T.y - 6} ${T.x} ${T.y} Q${T.x + 6} ${T.y + 10} ${T.x + 30} ${lowY + 2} Q150 ${lowY + 8} 200 ${lowY + 4}Z`}
        fill="#ef6f8f" stroke="#c2456a" strokeWidth="2.5" style={{ transition: 'all .15s' }} />
      {/* lips: pulled back in a smile (s) or pushed out round like a trumpet (sh) */}
      <path d={snd === 'sh' ? 'M30 80 Q14 88 20 100 L56 98 Q58 86 46 80Z' : snd === 's' ? 'M46 82 Q38 88 42 96 L60 97 Q62 87 56 82Z' : 'M40 78 Q30 84 34 94 L60 96 Q62 86 52 80Z'} fill="#e57373" />
      <g transform={`translate(0 ${jaw})`}><path d={snd === 'sh' ? 'M22 120 Q12 110 24 104 L60 108 Q62 118 52 122Z' : snd === 's' ? 'M42 116 Q36 108 44 104 L60 106 Q62 116 54 120Z' : 'M34 120 Q28 112 38 106 L60 110 Q62 120 52 124Z'} fill="#e57373" /></g>
      <path d="M56 88 L74 88 L73 104 Q65 108 57 104Z" fill="#fff" stroke="#c9c9c9" strokeWidth="1.5" />
      {/* air: one thin cool line (s) or wide warm puffs (sh) */}
      {snd === 's' && <path d="M56 106 L4 106" stroke={c} strokeWidth="3" strokeLinecap="round" strokeDasharray="8 6" strokeDashoffset={-t * 60} />}
      {snd === 'sh' && [-10, 0, 10].map(d => <path key={d} d={`M20 ${110 + d / 2} q-10 ${d} -18 ${d * 1.8}`} fill="none" stroke={c} strokeWidth="5" strokeLinecap="round" strokeDasharray="7 7" strokeDashoffset={-t * 40} opacity=".85" />)}
      {snd === 's' && label && <text x="2" y="124" fontSize="11" fill={c} fontWeight="900">thin · cool</text>}
      {snd === 'sh' && label && <text x="2" y="150" fontSize="11" fill={c} fontWeight="900">wide · warm</text>}
      {S && label && <text x="125" y="198" fontSize="15" textAnchor="middle" fill={c} fontWeight="900">{S.ipa} {S.name}</text>}
    </svg>
  );
}
/** front view of the lips: wide smile (s) or round trumpet (sh) */
export function Lips({ snd, size = 120 }: { snd: Snd | null; size?: number }) {
  const c = snd ? SOUNDS[snd].color : '#adb5bd';
  return (
    <svg viewBox="0 0 120 80" width={size} style={{ display: 'block', margin: '0 auto' }}>
      {snd === 'sh' ? (<>
        <ellipse cx="60" cy="40" rx="24" ry="22" fill="#e57373" stroke="#c75454" strokeWidth="2" />
        <ellipse cx="60" cy="40" rx="10" ry="10" fill="#5a1f2b" />
      </>) : (<>
        <path d={snd === 's' ? 'M8 34 Q60 18 112 34 Q60 66 8 34Z' : 'M20 38 Q60 26 100 38 Q60 56 20 38Z'} fill="#e57373" stroke="#c75454" strokeWidth="2" />
        <path d={snd === 's' ? 'M22 36 Q60 28 98 36 Q60 50 22 36Z' : 'M30 39 Q60 34 90 39 Q60 46 30 39Z'} fill="#fff" stroke="#ddd" />
        {snd === 's' && <line x1="24" y1="38" x2="96" y2="38" stroke="#ccc" strokeWidth="1.5" />}
      </>)}
      {snd && <text x="60" y="78" fontSize="11" textAnchor="middle" fill={c} fontWeight="900">{SOUNDS[snd].cue}</text>}
    </svg>
  );
}
function useTicker(on = true) {
  const [t, setT] = useState(0);
  useEffect(() => { if (!on) return; let raf = 0; const s = performance.now(); const f = (n: number) => { setT((n - s) / 1000); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [on]);
  return t;
}

/* ---------- 1) Reggae karaoke ---------- */
function Karaoke({ onNext }: { onNext: () => void }) {
  const audio = useRef<HTMLAudioElement | null>(null), lyric = useLyricDelay();
  const [si, setSi] = useState(() => { try { return Math.min(SONGS.length - 1, +(localStorage.getItem('seashe-song') || 0) || 0); } catch { return 0; } });
  const song = SONGS[si] || SONGS[0], ALL_LINES = useMemo(() => linesOf(song.sung), [si]);
  const [words, setWords] = useState<any[] | null>(null), [ok, setOk] = useState(true), [playing, setPlaying] = useState(false), [t, setT] = useState(0);
  const tick = useTicker(), sl = useSong(song.src);
  useEffect(() => { if (sl.url) SONGS.forEach(x => loadSong(x.src)); }, [sl.url]);
  useEffect(() => { setWords(null); fetch(song.words).then(r => r.ok ? r.json() : null).then(setWords).catch(() => setWords(null)); }, [si]);
  const pickSong = (i: number) => { audio.current?.pause(); setPlaying(false); setT(0); setSi(i); try { localStorage.setItem('seashe-song', String(i)); } catch { /* private mode */ } };
  useEffect(() => { let raf = 0; const f = () => { if (audio.current) setT(Math.max(0, audio.current.currentTime - lyric.ref.current)); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []);
  useEffect(() => () => { audio.current?.pause(); }, []);
  const { toks, lineStart } = useMemo(() => buildToks(words, song.sung, song.at), [words, si]);
  let cur = -1; lineStart.forEach((s, i) => { if (s != null && t >= s - .05) cur = i; });
  if (!playing && t === 0) cur = -1;
  const show = Math.max(0, cur), sec = ALL_LINES[show];
  let snd: Snd | null = null;
  for (const x of toks) { if (x.s >= 0 && x.s <= t && t - x.s < 1.2) { const s = sndOf(x.w); if (s) snd = s; } }
  if (!playing) snd = null;
  const act = playing && cur >= 0 ? actionOf(sec.l) : null;
  const freeze = playing && cur >= 0 && isFreeze(sec.l);
  const dur = audio.current && isFinite(audio.current.duration) ? audio.current.duration : 0;
  const seek = (x: number) => { const a = audio.current; if (!a) return; a.currentTime = Math.max(0, Math.min(dur || 0, x)); setT(a.currentTime); };
  const fmt = (x: number) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
  const toggle = () => { const a = audio.current; if (!a || !sl.url) return; if (a.paused) a.play().then(() => { setPlaying(true); setOk(true); }).catch(() => setOk(false)); else { a.pause(); setPlaying(false); } };
  const Line = ({ i, big }: { i: number; big: boolean }) => (
    <div className={'dp-line' + (big ? ' is-now' : '')} onClick={() => lineStart[i] != null && seek(lineStart[i] - .1)} title="Tap to sing this line">
      {toks.filter(x => x.line === i).map((x, j) => {
        const s = sndOf(x.w), sung = big && playing && x.s >= 0 && t >= x.s;
        return <span key={j} className={'dp-w' + (sung ? ' is-sung' : '') + (s ? ' is-k' : '') + (x.w.endsWith('-') ? ' is-joined' : '')} style={s ? { ['--c' as any]: SOUNDS[s].color } : undefined}>{x.w}</span>;
      })}
    </div>
  );
  return (
    <div className="dp-stage" style={{ background: snd ? SOUNDS[snd].bg : undefined }}>
      {!sl.url && <SongLoading pct={sl.pct} failed={sl.failed} retry={sl.retry} icon="🎺" />}
      <audio ref={audio} src={sl.url || undefined} key={song.src} preload="auto" onLoadedMetadata={() => { setT(0); setOk(true); }} onEnded={() => { setPlaying(false); setT(0); }} onError={() => setOk(false)} />
      <div className="dp-top">
        <span className="dp-part">{cur < 0 ? '😁🎺 See or She?' : sec.part}</span>
        {SONGS.length > 1 && <div className="rd-songs">{SONGS.map((x, i) => <button key={x.id} className={'rd-song' + (i === si ? ' is-on' : '')} onClick={() => pickSong(i)}>🎵 {x.name}</button>)}</div>}
        <div className="dp-legend">{(Object.keys(SOUNDS) as Snd[]).map(k => <span key={k} style={{ background: SOUNDS[k].color, opacity: snd && snd !== k ? .35 : 1 }}>{SOUNDS[k].cue} {SOUNDS[k].ipa}</span>)}</div>
      </div>
      <div className="dp-body">
        <div className={'dp-mouth' + (snd ? ' is-on' : '')}><Mouth snd={snd} t={tick} size={260} /><div className="ss-lips"><Lips snd={snd} size={130} /></div></div>
        <div className="dp-lyrics">
          {act && !freeze && <div className="rd-act" key={act}>{act}</div>}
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
      {!ok && sl.url && <p style={{ textAlign: 'center', color: '#fff', opacity: .8 }}>Tap ▶ to play the song.</p>}
      {freeze && <div className="dp-freeze ss-freeze" style={{ background: /sss/i.test(sec.l) ? 'rgba(58,134,255,.9)' : 'rgba(247,127,0,.9)' }}>🧊 FREEZE!<small>{/sss/i.test(sec.l) ? '😁 Show me SSS!' : '🎺 Show me SHH!'}</small></div>}
    </div>
  );
}

/* ---------- 2) Sound Lab ---------- */
function Lab({ onNext }: { onNext: () => void }) {
  const [snd, setSnd] = useState<Snd>('s'), t = useTicker(), S = SOUNDS[snd];
  return (
    <div className="dp-lab">
      <div className="dp-tabs">{(Object.keys(SOUNDS) as Snd[]).map(k => <button key={k} className={'dp-tab' + (k === snd ? ' is-on' : '')} style={{ ['--c' as any]: SOUNDS[k].color }} onClick={() => { setSnd(k); say(SOUNDS[k].ex); }}>{SOUNDS[k].cue} {SOUNDS[k].ipa}</button>)}</div>
      <div className="dp-labcard" style={{ background: S.bg, borderColor: S.color }}>
        <div><Mouth snd={snd} t={t} size={320} /><Lips snd={snd} size={150} /></div>
        <div className="dp-how">
          <h3 style={{ color: S.color }}>{S.ipa} {S.name}</h3>
          <p>👄 {S.how}</p><p>💨 {S.air}</p><p className="dp-ja">{S.ja}</p>
          <button className="dp-pill" onClick={() => say(S.ex)}>🔊 Hear “{S.ex}”</button>
        </div>
      </div>
      <div className="ss-check">
        <b>☝️ Finger air check</b> — hold one finger up in front of your lips.
        <span style={{ color: SOUNDS.s.color }}>SSS: a thin, cool line hits your finger.</span>
        <span style={{ color: SOUNDS.sh.color }}>SHH: a wide, warm puff covers your finger.</span>
      </div>
      <div className="ss-pairs">
        {PAIRS.map(p => (
          <div key={p.s} className="ss-pair">
            <button style={{ ['--c' as any]: SOUNDS.s.color }} onClick={() => say(p.s)}>{p.gs} {p.s}</button>
            <button style={{ ['--c' as any]: SOUNDS.sh.color }} onClick={() => say(p.sh)}>{p.gsh} {p.sh}</button>
          </div>
        ))}
      </div>
      <div style={{ textAlign: 'center', marginTop: 16 }}><button className="dp-go" onClick={onNext}><span>🎮</span> Play: Smile or Trumpet? <span>→</span></button></div>
    </div>
  );
}

/* ---------- 3) Games ---------- */
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - .5);
export function makeRounds(n = 10): [string, Snd][] {
  return shuffle(PAIRS.flatMap(p => [[p.s, 's'], [p.sh, 'sh']] as [string, Snd][])).slice(0, n);
}
function Streak({ n }: { n: number }) {
  if (n < 3) return null;
  return <div className="dp-streak">{n >= 5 ? '🔥🔥 ' : '🔥 '}{n} in a row!{n >= 5 ? ' DUB MASTER!' : ''}</div>;
}
function SmileTrumpet({ ctx }: { ctx: GameCtx }) {
  const N = 10;
  const [rounds, setRounds] = useState(() => makeRounds(N));
  const [i, setI] = useState(0), [score, setScore] = useState(0), [streak, setStreak] = useState(0), [pick, setPick] = useState<Snd | null>(null);
  const t = useTicker(), r = rounds[i];
  useEffect(() => { if (r) setTimeout(() => say(r[0]), 350); }, [i]);
  useEffect(() => { if (!r && score >= N - 1) sfx.win(); }, [r]);
  if (!r) return (
    <div className="dp-done">
      <div style={{ fontSize: 60 }}>{score >= N - 1 ? '😁🎺🏆' : '😁🎺'}</div>
      <h2>{score} / {N}</h2>
      <p>{score >= N - 1 ? 'Super ears! You can hear SEE and SHE!' : 'Nice try! Play again and beat your score!'}</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <button className="dp-pill" onClick={() => { setRounds(makeRounds(N)); setI(0); setScore(0); setStreak(0); }}>🔁 Again</button>
        <button className="dp-pill" onClick={() => ctx.finish(score, N, { title: 'Smile or Trumpet?' })}>✅ Finish</button>
      </div>
    </div>
  );
  const [w, ans] = r, p = PAIRS.find(x => x.s === w || x.sh === w)!;
  const choose = (s: Snd) => {
    if (pick) return; setPick(s); const ok = s === ans; ctx.record(w, ok);
    if (ok) { setScore(x => x + 1); setStreak(x => x + 1); sfx.good(); } else { setStreak(0); sfx.bad(); }
    setTimeout(() => { setPick(null); setI(n => n + 1); }, ok ? 1100 : 2300);
  };
  return (
    <div className="dp-game">
      <div className="dp-count">{i + 1} / {N} · ⭐ {score}</div>
      <Streak n={streak} />
      <button className="dp-listen" onClick={() => say(w)}>🔊 Listen again</button>
      {pick && <div className="dp-reveal" style={{ color: SOUNDS[ans].color }}>{ans === 's' ? p.gs : p.gsh} “{w}” → {SOUNDS[ans].cue}</div>}
      <div className="dp-choices">
        {(['s', 'sh'] as Snd[]).map(s => (
          <button key={s} className={'dp-choice' + (pick && s === ans ? ' is-right' : '') + (pick === s && s !== ans ? ' is-wrong' : '')} style={{ ['--c' as any]: SOUNDS[s].color, background: SOUNDS[s].bg }} onClick={() => choose(s)}>
            <Lips snd={s} size={150} />
            <b>{s === 's' ? '😁 SMILE (s)' : '🎺 TRUMPET (sh)'}</b>
          </button>
        ))}
      </div>
    </div>
  );
}
/* Dub Freeze: the teacher taps, the screen calls a sound, 3-2-1, the class freezes in the pose, then the answer shows */
export const CALLS: { say: string; snd: Snd }[] = [
  { say: 'SSS', snd: 's' }, { say: 'SHH', snd: 'sh' }, { say: 'SEE', snd: 's' }, { say: 'SHE', snd: 'sh' },
  ...PAIRS.slice(1, 5).flatMap(p => [{ say: p.s.toUpperCase(), snd: 's' as Snd }, { say: p.sh.toUpperCase(), snd: 'sh' as Snd }]),
];
function DubFreeze() {
  const [call, setCall] = useState<{ say: string; snd: Snd } | null>(null), [n, setN] = useState(0), [phase, setPhase] = useState<'idle' | 'count' | 'show'>('idle');
  const t = useTicker();
  const next = () => {
    const c = shuffle(CALLS.filter(x => x.say !== call?.say))[0]; setCall(c); setPhase('count'); setN(3); say(c.say.toLowerCase() === 'sss' ? 's' : c.say.toLowerCase() === 'shh' ? 'sh' : c.say.toLowerCase());
    [2, 1].forEach((k, j) => setTimeout(() => setN(k), (j + 1) * 800));
    setTimeout(() => { setPhase('show'); sfx.kick?.(); }, 2400);
  };
  return (
    <div className="dp-game">
      <p className="ss-sub">Teacher: tap the button. Class: make the mouth and FREEZE on 3-2-1!</p>
      {call && <div className="ss-call" style={{ color: SOUNDS[call.snd].color }}>Show me {call.say}!</div>}
      {phase === 'count' && <div className="ss-count" key={n}>{n}</div>}
      {phase === 'show' && call && (
        <div className="dp-labcard ss-show" style={{ background: SOUNDS[call.snd].bg, borderColor: SOUNDS[call.snd].color }}>
          <div><Mouth snd={call.snd} t={t} size={240} label={false} /></div>
          <div className="dp-how"><h3 style={{ color: SOUNDS[call.snd].color }}>🧊 FREEZE! {SOUNDS[call.snd].cue}</h3><Lips snd={call.snd} size={170} /><p>Who has a {call.snd === 's' ? 'big wide smile 😁' : 'round trumpet mouth 🎺'}?</p></div>
        </div>
      )}
      <button className="dp-go" style={{ marginTop: 14 }} onClick={next} disabled={phase === 'count'}><span>🧊</span> {call ? 'Next call!' : 'Start Dub Freeze!'}</button>
    </div>
  );
}
function Games({ ctx }: { ctx: GameCtx }) {
  const [mode, setMode] = useState<'st' | 'df'>('st'), [run, setRun] = useState(0);
  return (
    <div>
      <div className="dp-tabs">
        <button className={'dp-tab' + (mode === 'st' ? ' is-on' : '')} style={{ ['--c' as any]: SOUNDS.s.color }} onClick={() => { setMode('st'); setRun(r => r + 1); }}>😁🎺 Smile or Trumpet?</button>
        <button className={'dp-tab' + (mode === 'df' ? ' is-on' : '')} style={{ ['--c' as any]: SOUNDS.sh.color }} onClick={() => { setMode('df'); setRun(r => r + 1); }}>🧊 Dub Freeze</button>
      </div>
      {mode === 'st' ? <SmileTrumpet key={'s' + run} ctx={ctx} /> : <DubFreeze key={'d' + run} />}
    </div>
  );
}

export function SeaShe({ ctx }: { ctx: GameCtx }) {
  const [stage, setStage] = useState<'song' | 'lab' | 'game'>('song'), [big, setBig] = useState(false), root = useRef<HTMLDivElement | null>(null);
  useEffect(() => { const f = () => { if (!document.fullscreenElement) setBig(false); }; document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  const toggleBig = () => { const el = root.current; if (!big) { setBig(true); el?.requestFullscreen?.().catch(() => {}); } else { setBig(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } };
  const tab = (s: typeof stage, l: string) => <button className={'dp-stab' + (stage === s ? ' is-on' : '')} onClick={() => { stopSpeech(); setStage(s); }}>{l}</button>;
  return (
    <div ref={root} className={'dp' + (big ? ' is-big' : '')} style={{ padding: 8 }}>
      <div className="dp-stabs">{tab('song', '🎵 1 Reggae Song')}{tab('lab', '👄 2 Sound Lab')}{tab('game', '🎮 3 Games')}
        <button className="dp-stab dp-bigbtn" onClick={toggleBig}>{big ? '✕ Normal size' : '📺 Big screen'}</button></div>
      {stage === 'song' && <Karaoke onNext={() => setStage('lab')} />}
      {stage === 'lab' && <Lab onNext={() => setStage('game')} />}
      {stage === 'game' && <Games ctx={ctx} />}
      <style>{CSS + SS_CSS}</style>
    </div>
  );
}
const SS_CSS = `
.rd-act{align-self:center;font-size:clamp(20px,3.4vw,34px);font-weight:900;color:#1d3557;background:#fff3c4;padding:6px 20px;border-radius:999px;box-shadow:0 4px 0 rgba(0,0,0,.15);animation:dpPop .3s}
.dp.is-big .rd-act{font-size:clamp(30px,4.6vw,64px)}
.rd-songs{display:flex;gap:6px}.rd-song{border:none;border-radius:999px;padding:6px 14px;font:inherit;font-weight:800;font-size:14px;background:rgba(255,255,255,.25);color:#fff;cursor:pointer}.rd-song.is-on{background:#fff;color:#1d3557}
.ss-lips{margin-top:8px;background:rgba(255,255,255,.85);border-radius:20px;padding:6px}
.dp.is-big .ss-lips svg{width:60%!important}
.ss-freeze{flex-direction:column}.ss-freeze small{font-size:.45em;margin-top:8px}
.ss-check{margin:16px auto 0;max-width:760px;display:flex;flex-direction:column;gap:4px;background:#fff;border-radius:20px;padding:14px 18px;font-size:17px;box-shadow:0 3px 0 rgba(0,0,0,.08)}.ss-check span{font-weight:800}
.ss-pairs{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;max-width:860px;margin:14px auto 0}
.ss-pair{display:flex;gap:6px}.ss-pair button{flex:1;border:3px solid var(--c);color:var(--c);background:#fff;border-radius:16px;padding:10px 6px;font:inherit;font-weight:900;font-size:18px;cursor:pointer}
.ss-sub{font-size:17px;opacity:.8}.ss-call{font-size:clamp(38px,7vw,80px);font-weight:900;margin:8px 0}
.ss-count{font-size:clamp(70px,14vw,160px);font-weight:900;color:#1d3557;animation:dpPop .4s}
.ss-show{margin-top:8px;animation:dpPop .35s}`;
