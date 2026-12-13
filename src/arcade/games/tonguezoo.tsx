// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* 🐰🦁🐆🦭🦈 Tongue Zoo (Sounds tab, every grade): R, L, CH, S, SH — one animal per tongue spot
   (after the classroom tongue-target chart Renjith shared). A male/female dancehall-pop duet.
   Each sound has a SIDE view (where the tongue goes) and a FRONT view of the lips (Renjith: "the front lips view was really helpful").
   1) Karaoke (ACE-Step 1.5, scripts/colab/songs/tonguezoo.json → public/tonguezoo/song.mp3 + json)
   2) Zoo Lab: the five mouths, and the pairs Japanese kids mix up (R/L, S/SH, CH/SH)
   3) Games: "Which animal?" (hear right/light, sea/she, chip/ship… pick the animal) and "Tongue Detective" (see a mouth, name the sound). */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { CSS } from './dubphonics';
import { useSong, SongLoading, loadSong, useLyricDelay, KaraokeTools } from '../lib/songload';

export type Snd = 'r' | 'l' | 'ch' | 's' | 'sh';
export const SOUNDS: Record<Snd, { ipa: string; animal: string; emoji: string; color: string; bg: string; move: string; how: string; lips: string; air: string; ja: string; ex: string }> = {
  r: { ipa: '/r/', animal: 'Rabbit', emoji: '🐰', color: '#ff7a59', bg: '#ffece5', move: 'Curl it back — don’t touch!', how: 'Tongue tip curls UP and BACK. It touches NOTHING.', lips: 'Lips a little round.', air: 'Voice on: rrr…', ja: '舌先を上にそらせて、どこにもつけない。くちびるは少し丸く', ex: 'red' },
  l: { ipa: '/l/', animal: 'Lion', emoji: '🦁', color: '#f2b705', bg: '#fff6d6', move: 'Tip up — touch the top!', how: 'Tongue tip TOUCHES the bump behind your top teeth.', lips: 'Mouth open, relaxed — you can see the tongue tip.', air: 'Voice flows around the sides: lll…', ja: '舌先を上の歯のうしろにピタッとつける', ex: 'light' },
  ch: { ipa: '/tʃ/', animal: 'Cheetah', emoji: '🐆', color: '#2bb673', bg: '#e2f7ec', move: 'Tap and push — ch!', how: 'Tongue presses the bump and the roof… then pops off.', lips: 'Lips pushed out, square-round.', air: 'A short burst: ch!', ja: '舌を上につけて止めて、パッとはなす「チ」', ex: 'cheese' },
  s: { ipa: '/s/', animal: 'Seal', emoji: '🦭', color: '#3a86ff', bg: '#e4efff', move: 'Smile wide — sss!', how: 'Tongue tip close to the bump, NOT touching. Teeth almost closed.', lips: 'Big wide smile.', air: 'A thin, cool stream: sss…', ja: 'ニコッと歯をとじて、舌先は近づけるだけ。細い息', ex: 'sea' },
  sh: { ipa: '/ʃ/', animal: 'Shark', emoji: '🦈', color: '#8e5cd9', bg: '#efe7fb', move: 'Round lips — shh!', how: 'Tongue pulls BACK a little and gets wide.', lips: 'Lips round, like a trumpet.', air: 'A wide, warm puff: shh…', ja: 'くちびるを前に丸く。舌は少しうしろ。広い息', ex: 'she' },
};
export const ORDER: Snd[] = ['r', 'l', 'ch', 's', 'sh'];

type Sec = { part: string; lines: string[] };
/* must match the lyrics in scripts/colab/songs/tonguezoo.json (without the [section] tags) */
export const LYRICS: Sec[] = [
  { part: 'Intro', lines: ['Five little animals, one big beat!', 'Move your tongue, move your feet!'] },
  { part: '🐰 R & 🦁 L', lines: ["Rabbit says R! Curl it back, don't touch!", 'Red! Red! Run, run, run!', 'Lion says L! Tip up, touch the top!', 'Light! Light! Lemon, lemon, la!', 'Red light! Red light! R and L!'] },
  { part: '🦭 S & 🦈 SH', lines: ['Seal says S! Smile wide, sss, sss!', 'Sea! Sea! Sun, sun, sun!', 'Shark says SH! Round lips, shh, shh!', 'She! She! Shoe, shoe, shoe!', 'She sees the sea! She sees the sea!'] },
  { part: '🐆 CH', lines: ['Cheetah says CH! Tap and push, ch, ch!', 'Cheese! Cheese! Chew, chew, chew!', 'Cheetah, cheetah, catch me if you can!'] },
  { part: 'Chorus', lines: ['Rabbit, lion, cheetah, seal and shark!', 'Move your tongue and light up the dark!', 'R! L! CH! S! SH!', 'Tongue zoo! Tongue zoo! Yeah!'] },
  { part: 'Switch!', lines: ['Right! Light!', 'Sea! She!', 'Chip! Ship!', 'Chair! Share!', "Switch your tongue, don't stop!"] },
  { part: 'Chorus', lines: ['Rabbit, lion, cheetah, seal and shark!', 'Move your tongue and light up the dark!', 'R! L! CH! S! SH!', 'Tongue zoo! Tongue zoo! Yeah!'] },
  { part: 'Outro', lines: ['Rabbit, lion, cheetah, seal, shark!', 'Tongue zoo!'] },
];
/* what take 1 (seed 7, Renjith's pick) sings, with pinned line starts: the hook comes four times, the cheetah sings "ch-ch" */
const CHORUS: string[] = ['Rabbit, lion, cheetah, seal and shark!', 'Move your tongue and light up the dark!', 'R! L! CH! S! SH!', 'Tongue zoo! Tongue zoo! Yeah!'];
const SUNG_1: Sec[] = [
  { part: 'Intro', lines: ['Five little animals, one big beat!', 'Move your animals! One big beat!', 'Move your tongue, move your feet!'] },
  LYRICS[1],
  LYRICS[2],
  { part: '🐆 CH', lines: ['Cheetah says CH! Ch-ch! Tap and push!', 'Ch-ch! Ch-ch! Ch-ch!'] },
  { part: 'Chorus', lines: [CHORUS[0], CHORUS[1], 'R! L! CH! CH!', CHORUS[3]] },
  { part: 'Chorus', lines: CHORUS },
  LYRICS[5],
  { part: 'Chorus', lines: [CHORUS[0], CHORUS[1], CHORUS[2], 'Tongue zoo! Yeah!'] },
  { part: 'Outro', lines: [CHORUS[0], CHORUS[1], CHORUS[2], 'Tongue zoo! Yeah!', 'Rabbit, lion, cheetah, seal and shark!', 'Tongue zoo!'] },
];
const AT_1 = [0, 6.82, 10.02, 12.28, 15.56, 17.4, 20.54, 22.02, 27.08, 29.98, 32.02, 34.88, 36.76, 41.74, 44.22,
  47.4, 50.22, 52.38, 54.76, 57.3, 59.96, 62.34, 65.08, 68.32, 71.0, 72.52, 77.58, 78.96, 81.72, 84.94, 87.06, 90.52,
  92.08, 94.84, 96.98, 99.96, 101.92, 104.92];
export const SONGS: { id: string; name: string; src: string; words: string; sung: Sec[]; at?: number[] }[] = [
  { id: '1', name: 'Song', src: '/tonguezoo/song.mp3', words: '/tonguezoo/song.json', sung: SUNG_1, at: AT_1 },
];
const linesOf = (sung: Sec[]) => sung.flatMap(sec => sec.lines.map(l => ({ l, part: sec.part })));

/** the sound a sung word shows: the animal names and the practice words */
const WORD_SND: Record<string, Snd> = {
  rabbit: 'r', r: 'r', red: 'r', run: 'r', right: 'r',
  lion: 'l', l: 'l', light: 'l', lemon: 'l', la: 'l',
  cheetah: 'ch', ch: 'ch', cheese: 'ch', chew: 'ch', catch: 'ch', chip: 'ch', chair: 'ch',
  seal: 's', s: 's', sss: 's', sea: 's', sun: 's', sees: 's', smile: 's',
  shark: 'sh', sh: 'sh', shh: 'sh', she: 'sh', shoe: 'sh', ship: 'sh', share: 'sh',
};
const ALIAS: Record<string, string> = { chee: 'ch', check: 'ch', esh: 'sh', charm: 'shark', tongues: 'tongue', zoom: 'zoo', are: 'r', ar: 'r', el: 'l', ell: 'l', see: 'sea', c: 'sea', es: 's', ss: 'sss', shhh: 'shh', chu: 'chew', choo: 'chew', lah: 'la', cheeta: 'cheetah', sheet: 'she' };
const norm = (w: string) => { const n = w.toLowerCase().replace(/[^a-z']/g, ''); return ALIAS[n] || n; };
export function sndOf(raw: string): Snd | null { return WORD_SND[norm(raw)] || null; }
export function actionOf(line: string): string | null {
  const l = line.toLowerCase();
  if (/^rabbit says/.test(l)) return '🐰 Curl it back!';
  if (/^lion says/.test(l)) return '🦁 Tip up — touch!';
  if (/^seal says/.test(l)) return '🦭 Smile wide!';
  if (/^shark says/.test(l)) return '🦈 Round lips!';
  if (/^cheetah says/.test(l)) return '🐆 Tap and push!';
  if (/^ch-ch/.test(l)) return '🐆 ch! ch! ch!';
  if (/red light/.test(l)) return '🚦 R then L!';
  if (/she sees/.test(l)) return '🦈 she → 🦭 sees';
  if (/catch me/.test(l)) return '🐆 Run in place!';
  if (/^right/.test(l)) return '🐰 right · 🦁 light';
  if (/^sea! she/.test(l)) return '🦭 sea · 🦈 she';
  if (/^chip/.test(l)) return '🐆 chip · 🦈 ship';
  if (/^chair/.test(l)) return '🐆 chair · 🦈 share';
  if (/^r! l!/.test(l)) return '🐰 🦁 🐆 🦭 🦈';
  if (/tongue zoo/.test(l)) return '🙌 Tongue zoo!';
  if (/move your/.test(l)) return '💃 Move!';
  return null;
}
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

/* ---------- SIDE view: where the tongue goes (like the tongue-target chart) ---------- */
export function Side({ snd, t, size = 300, label = true }: { snd: Snd | null; t: number; size?: number; label?: boolean }) {
  const S = snd ? SOUNDS[snd] : null, c = S?.color || '#adb5bd';
  const pop = snd === 'ch' ? (Math.sin(t * 5) + 1) / 2 : 0;   // ch: press … pop off
  const jaw = snd === 's' ? 3 : snd === 'sh' ? 6 : snd === 'ch' ? 5 + pop * 5 : snd === 'r' ? 9 : snd === 'l' ? 12 : 8;
  // tongue tip (x, y) and hump (hx, hy)
  const T = snd === 'r' ? { x: 104, y: 99, hx: 140, hy: 112 }
    : snd === 'l' ? { x: 82, y: 90, hx: 122, hy: 106 }
    : snd === 'ch' ? { x: 82 + pop * 6, y: 90 + pop * 10, hx: 112, hy: 88 + pop * 12 }
    : snd === 's' ? { x: 80, y: 95, hx: 122, hy: 108 }
    : snd === 'sh' ? { x: 90, y: 99, hx: 116, hy: 92 }
    : { x: 90, y: 116, hx: 128, hy: 111 };
  const lowY = 118 + jaw;
  const touch = snd === 'l' || (snd === 'ch' && pop < .4);
  const round = snd === 'sh' || snd === 'ch' || snd === 'r', smile = snd === 's';
  return (
    <svg viewBox="0 0 250 204" width={size} style={{ maxWidth: '100%', display: 'block', margin: '0 auto', borderRadius: 26, background: S?.bg || '#f1f3f5', transition: 'background .25s' }}>
      <path d="M34 40 Q120 6 200 50 L206 96 Q180 86 150 84 Q120 82 96 86 L80 90 Q66 70 34 40Z" fill="#f2c9a0" />
      <path d="M40 40 Q22 50 18 62 Q26 68 40 66Z" fill="#e8b88f" />
      <path d="M80 92 Q86 84 96 86 Q130 80 168 88 Q190 94 200 104" fill="none" stroke="#b5654a" strokeWidth="5" strokeLinecap="round" />
      {/* the target spot, like the chart's arrows */}
      {snd && snd !== 'sh' && <circle cx={snd === 'r' ? 100 : 86} cy={snd === 'r' ? 86 : 88} r={touch ? 6 : 4} fill={c} stroke="#fff" strokeWidth="2" />}
      {label && snd && <text x={snd === 'r' ? 108 : 94} y={snd === 'r' ? 66 : 74} fontSize="10" fill={c} fontWeight="900">{snd === 'r' ? 'curl up — no touch ↓' : snd === 'l' ? '↙ touch here' : snd === 'ch' ? '↙ press, then pop' : snd === 's' ? '↙ close, no touch' : 'tongue back ↓'}</text>}
      <path d="M56 88 L74 88 L73 104 Q65 108 57 104Z" fill="#fff" stroke="#c9c9c9" strokeWidth="1.5" />
      <g transform={`translate(0 ${jaw})`}>
        <path d="M36 122 Q40 168 110 176 Q170 178 204 132 L200 112 Q170 124 130 124 Q90 124 70 116Z" fill="#f2c9a0" stroke="#d29b6c" strokeWidth="2" />
        <path d="M58 104 Q66 101 73 104 L72 118 L59 118Z" fill="#fff" stroke="#c9c9c9" strokeWidth="1.5" />
      </g>
      <path d={`M200 ${lowY + 4} Q${T.hx + 34} ${T.hy - 4} ${T.hx} ${T.hy} Q${T.x + 14} ${T.y - 6} ${T.x} ${T.y} Q${T.x + 6} ${T.y + 10} ${T.x + 30} ${lowY + 2} Q150 ${lowY + 8} 200 ${lowY + 4}Z`}
        fill="#ef6f8f" stroke="#c2456a" strokeWidth="2.5" style={{ transition: 'all .12s' }} />
      {snd === 'r' && <path d="M104 99 q4 -8 12 -6" fill="none" stroke="#c2456a" strokeWidth="3" strokeLinecap="round" />}
      {/* lips */}
      <path d={round ? 'M30 80 Q14 88 20 100 L56 98 Q58 86 46 80Z' : smile ? 'M46 82 Q38 88 42 96 L60 97 Q62 87 56 82Z' : 'M40 78 Q30 84 34 94 L60 96 Q62 86 52 80Z'} fill="#e57373" />
      <g transform={`translate(0 ${jaw})`}><path d={round ? 'M22 120 Q12 110 24 104 L60 108 Q62 118 52 122Z' : smile ? 'M42 116 Q36 108 44 104 L60 106 Q62 116 54 120Z' : 'M34 120 Q28 112 38 106 L60 110 Q62 120 52 124Z'} fill="#e57373" /></g>
      <path d="M56 88 L74 88 L73 104 Q65 108 57 104Z" fill="#fff" stroke="#c9c9c9" strokeWidth="1.5" />
      {/* air */}
      {snd === 's' && <path d="M56 106 L4 106" stroke={c} strokeWidth="3" strokeLinecap="round" strokeDasharray="8 6" strokeDashoffset={-t * 60} />}
      {snd === 'sh' && [-10, 0, 10].map(d => <path key={d} d={`M20 ${110 + d / 2} q-10 ${d} -18 ${d * 1.8}`} fill="none" stroke={c} strokeWidth="5" strokeLinecap="round" strokeDasharray="7 7" strokeDashoffset={-t * 40} opacity=".85" />)}
      {snd === 'ch' && pop > .5 && <text x="2" y="112" fontSize="18" fill={c} fontWeight="900">ch!</text>}
      {snd === 'l' && [0, 1].map(i => <path key={i} d={`M120 ${116 + i * 8} Q90 ${122 + i * 8} 40 ${112 + i * 8}`} fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeDasharray="6 6" strokeDashoffset={-t * 40 - i * 4} opacity=".8" />)}
      {S && label && <text x="125" y="198" fontSize="15" textAnchor="middle" fill={c} fontWeight="900">{S.emoji} {S.ipa} {S.animal}</text>}
    </svg>
  );
}
const CUE: Record<Snd, string> = { r: 'a little round', l: 'see the tip up!', ch: 'push out, square', s: 'big smile', sh: 'round trumpet' };
/* ---------- FRONT view: the lips (and the tongue tip for L) ---------- */
export function Front({ snd, size = 130, label = true }: { snd: Snd | null; size?: number; label?: boolean }) {
  const c = snd ? SOUNDS[snd].color : '#adb5bd';
  return (
    <svg viewBox="0 0 120 84" width={size} style={{ display: 'block', margin: '0 auto' }}>
      {snd === 'sh' && (<><ellipse cx="60" cy="38" rx="24" ry="22" fill="#e57373" stroke="#c75454" strokeWidth="2" /><ellipse cx="60" cy="38" rx="10" ry="10" fill="#5a1f2b" /></>)}
      {snd === 'ch' && (<><rect x="36" y="16" width="48" height="44" rx="18" fill="#e57373" stroke="#c75454" strokeWidth="2" /><rect x="48" y="28" width="24" height="18" rx="8" fill="#5a1f2b" /><rect x="50" y="28" width="20" height="5" fill="#fff" /></>)}
      {snd === 'r' && (<><ellipse cx="60" cy="38" rx="28" ry="20" fill="#e57373" stroke="#c75454" strokeWidth="2" /><ellipse cx="60" cy="38" rx="14" ry="9" fill="#5a1f2b" /><path d="M52 41 Q60 31 68 41" fill="#ef6f8f" /></>)}
      {snd === 'l' && (<><path d="M14 30 Q60 8 106 30 Q60 76 14 30Z" fill="#e57373" stroke="#c75454" strokeWidth="2" /><path d="M24 31 Q60 18 96 31 Q60 64 24 31Z" fill="#5a1f2b" /><path d="M34 26 Q60 18 86 26 L84 31 Q60 26 36 31Z" fill="#fff" /><path d="M48 52 Q50 30 60 30 Q70 30 72 52Z" fill="#ef6f8f" stroke="#c2456a" strokeWidth="1.5" /></>)}
      {snd === 's' && (<><path d="M8 34 Q60 18 112 34 Q60 66 8 34Z" fill="#e57373" stroke="#c75454" strokeWidth="2" /><path d="M22 36 Q60 28 98 36 Q60 50 22 36Z" fill="#fff" stroke="#ddd" /><line x1="24" y1="38" x2="96" y2="38" stroke="#ccc" strokeWidth="1.5" /></>)}
      {!snd && <path d="M20 38 Q60 26 100 38 Q60 56 20 38Z" fill="#e57373" stroke="#c75454" strokeWidth="2" />}
      {snd && label && <text x="60" y="80" fontSize="11" textAnchor="middle" fill={c} fontWeight="900">{CUE[snd]}</text>}
    </svg>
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
  const [si, setSi] = useState(() => { try { return Math.min(SONGS.length - 1, +(localStorage.getItem('tonguezoo-song') || 0) || 0); } catch { return 0; } });
  const song = SONGS[si] || SONGS[0], ALL_LINES = useMemo(() => linesOf(song.sung), [si]);
  const [words, setWords] = useState<any[] | null>(null), [ok, setOk] = useState(true), [playing, setPlaying] = useState(false), [t, setT] = useState(0);
  const tick = useTicker(), sl = useSong(song.src);
  useEffect(() => { if (sl.url) SONGS.forEach(x => loadSong(x.src)); }, [sl.url]);
  useEffect(() => { setWords(null); fetch(song.words).then(r => r.ok ? r.json() : null).then(setWords).catch(() => setWords(null)); }, [si]);
  const pickSong = (i: number) => { audio.current?.pause(); setPlaying(false); setT(0); setSi(i); try { localStorage.setItem('tonguezoo-song', String(i)); } catch { /* private mode */ } };
  useEffect(() => { let raf = 0; const f = () => { if (audio.current) setT(Math.max(0, audio.current.currentTime - lyric.ref.current)); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []);
  useEffect(() => () => { audio.current?.pause(); }, []);
  const { toks, lineStart } = useMemo(() => buildToks(words, song.sung, song.at), [words, si]);
  let cur = -1; lineStart.forEach((s, i) => { if (s != null && t >= s - .05) cur = i; });
  if (!playing && t === 0) cur = -1;
  const show = Math.max(0, cur), sec = ALL_LINES[show];
  let snd: Snd | null = null;
  for (const x of toks) { if (x.s >= 0 && x.s <= t && t - x.s < 1.6) { const s = sndOf(x.w); if (s) snd = s; } }
  // between sound words, keep showing the line's own animal ("Lion says L! Tip up, touch the top!" stays 🦁)
  if (!snd && cur >= 0) { const own = toks.find(x => x.line === cur && sndOf(x.w)); if (own) snd = sndOf(own.w); }
  if (!playing) snd = null;
  const act = playing && cur >= 0 ? actionOf(sec.l) : null;
  const dur = audio.current && isFinite(audio.current.duration) ? audio.current.duration : 0;
  const seek = (x: number) => { const a = audio.current; if (!a) return; a.currentTime = Math.max(0, Math.min(dur || 0, x)); setT(a.currentTime); };
  const fmt = (x: number) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
  const toggle = () => { const a = audio.current; if (!a || !sl.url) return; if (a.paused) a.play().then(() => { setPlaying(true); setOk(true); }).catch(() => setOk(false)); else { a.pause(); setPlaying(false); } };
  const Line = ({ i, big }: { i: number; big: boolean }) => (
    <div className={'dp-line' + (big ? ' is-now' : '')} onClick={() => lineStart[i] != null && seek(lineStart[i] - .1)} title="Tap to sing this line">
      {toks.filter(x => x.line === i).map((x, j) => {
        const s = sndOf(x.w), sung = big && playing && x.s >= 0 && t >= x.s;
        return <span key={j} className={'dp-w' + (sung ? ' is-sung' : '') + (s ? ' is-k' : '')} style={s ? { ['--c' as any]: SOUNDS[s].color } : undefined}>{x.w}</span>;
      })}
    </div>
  );
  return (
    <div className="dp-stage" style={{ background: snd ? SOUNDS[snd].bg : undefined }}>
      {!sl.url && <SongLoading pct={sl.pct} failed={sl.failed} retry={sl.retry} icon="🦁" />}
      <audio ref={audio} src={sl.url || undefined} key={song.src} preload="auto" onLoadedMetadata={() => { setT(0); setOk(true); }} onEnded={() => { setPlaying(false); setT(0); }} onError={() => setOk(false)} />
      <div className="dp-top">
        <span className="dp-part">{cur < 0 ? '🐰🦁🐆🦭🦈 Tongue Zoo' : sec.part}</span>
        {SONGS.length > 1 && <div className="rd-songs">{SONGS.map((x, i) => <button key={x.id} className={'rd-song' + (i === si ? ' is-on' : '')} onClick={() => pickSong(i)}>🎵 {x.name}</button>)}</div>}
        <div className="dp-legend">{ORDER.map(k => <span key={k} style={{ background: SOUNDS[k].color, opacity: snd && snd !== k ? .35 : 1 }}>{SOUNDS[k].emoji} {SOUNDS[k].ipa}</span>)}</div>
      </div>
      <div className="dp-body">
        <div className={'dp-mouth' + (snd ? ' is-on' : '')}>
          <Side snd={snd} t={tick} size={260} />
          <div className="ss-lips"><Front snd={snd} size={150} /></div>
          {snd && <div className="tz-move" style={{ color: SOUNDS[snd].color }}>{SOUNDS[snd].move}</div>}
        </div>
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
        <button className="dp-next" onClick={() => { audio.current?.pause(); setPlaying(false); onNext(); }}>🦁 Zoo Lab →</button>
      </div>
      {!ok && sl.url && <p style={{ textAlign: 'center', color: '#fff', opacity: .8 }}>Tap ▶ to play the song.</p>}
    </div>
  );
}

/* ---------- 2) Zoo Lab ---------- */
const PAIRS_LAB: [Snd, Snd, string][] = [['r', 'l', 'right · light'], ['s', 'sh', 'sea · she'], ['ch', 'sh', 'chip · ship']];
function Lab({ onNext }: { onNext: () => void }) {
  const [snd, setSnd] = useState<Snd>('r'), t = useTicker(), S = SOUNDS[snd];
  return (
    <div className="dp-lab">
      <div className="dp-tabs">{ORDER.map(k => <button key={k} className={'dp-tab' + (k === snd ? ' is-on' : '')} style={{ ['--c' as any]: SOUNDS[k].color }} onClick={() => { setSnd(k); say(SOUNDS[k].ex); }}>{SOUNDS[k].emoji} {SOUNDS[k].ipa} {SOUNDS[k].animal}</button>)}</div>
      <div className="dp-labcard" style={{ background: S.bg, borderColor: S.color }}>
        <div><Side snd={snd} t={t} size={320} /><Front snd={snd} size={170} /></div>
        <div className="dp-how">
          <h3 style={{ color: S.color }}>{S.emoji} {S.animal} says {S.ipa}</h3>
          <p className="tz-move" style={{ color: S.color }}>“{S.move}”</p>
          <p>👅 {S.how}</p><p>👄 {S.lips}</p><p>💨 {S.air}</p><p className="dp-ja">{S.ja}</p>
          <button className="dp-pill" onClick={() => say(S.ex)}>🔊 Hear “{S.ex}”</button>
        </div>
      </div>
      {PAIRS_LAB.map(([a, b, w]) => (
        <div key={w} className="dp-vs">
          <div><Side snd={a} t={t} size={150} label={false} /><Front snd={a} size={90} label={false} /><b style={{ color: SOUNDS[a].color }}>{SOUNDS[a].emoji} {w.split(' · ')[0]}</b></div>
          <div className="dp-vsx">VS</div>
          <div><Side snd={b} t={t} size={150} label={false} /><Front snd={b} size={90} label={false} /><b style={{ color: SOUNDS[b].color }}>{SOUNDS[b].emoji} {w.split(' · ')[1]}</b></div>
        </div>
      ))}
      <div style={{ textAlign: 'center', marginTop: 16 }}><button className="dp-go" onClick={onNext}><span>🎮</span> Play: Which animal? <span>→</span></button></div>
    </div>
  );
}

/* ---------- 3) Games ---------- */
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - .5);
/* minimal pairs: [word, its sound, the sound it gets mixed up with] */
export const PAIRS: [string, Snd, string, Snd][] = [
  ['right', 'r', 'light', 'l'], ['rock', 'r', 'lock', 'l'], ['red', 'r', 'led', 'l'], ['road', 'r', 'load', 'l'],
  ['sea', 's', 'she', 'sh'], ['sip', 's', 'ship', 'sh'], ['sell', 's', 'shell', 'sh'], ['sign', 's', 'shine', 'sh'],
  ['chip', 'ch', 'ship', 'sh'], ['chair', 'ch', 'share', 'sh'], ['chop', 'ch', 'shop', 'sh'], ['cheese', 'ch', 'she’s', 'sh'],
];
export function animalRounds(n = 10): { w: string; ans: Snd; other: Snd }[] {
  return shuffle(PAIRS.flatMap(([a, sa, b, sb]) => [{ w: a, ans: sa, other: sb }, { w: b.replace('’', "'"), ans: sb, other: sa }])).slice(0, n);
}
function Done({ score, n, title, again, ctx }: any) {
  useEffect(() => { if (score >= n - 1) sfx.win(); }, []);
  return (
    <div className="dp-done">
      <div style={{ fontSize: 60 }}>{score >= n - 1 ? '🦁🏆' : '🐰'}</div>
      <h2>{score} / {n}</h2><p>{score >= n - 1 ? 'Zoo keeper! You know every tongue!' : 'Nice try! Play again and beat your score!'}</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <button className="dp-pill" onClick={again}>🔁 Again</button>
        <button className="dp-pill" onClick={() => ctx.finish(score, n, { title })}>✅ Finish</button>
      </div>
    </div>
  );
}
function WhichAnimal({ ctx }: { ctx: GameCtx }) {
  const N = 10;
  const [rounds, setRounds] = useState(() => animalRounds(N)), [i, setI] = useState(0), [score, setScore] = useState(0), [pick, setPick] = useState<Snd | null>(null);
  const t = useTicker(), r = rounds[i];
  const opts = useMemo(() => (r ? shuffle([r.ans, r.other]) : []), [i, rounds]);
  useEffect(() => { if (r) setTimeout(() => say(r.w), 350); }, [i, rounds]);
  if (!r) return <Done score={score} n={N} title="Which animal?" ctx={ctx} again={() => { setRounds(animalRounds(N)); setI(0); setScore(0); }} />;
  const choose = (s: Snd) => {
    if (pick) return; setPick(s); const ok = s === r.ans; ctx.record(r.w, ok);
    if (ok) { setScore(x => x + 1); sfx.good(); } else sfx.bad();
    setTimeout(() => { setPick(null); setI(n => n + 1); }, ok ? 1100 : 2300);
  };
  return (
    <div className="dp-game">
      <div className="dp-count">{i + 1} / {N} · ⭐ {score}</div>
      <button className="dp-listen" onClick={() => say(r.w)}>🔊 Listen again</button>
      {pick && <div className="dp-reveal" style={{ color: SOUNDS[r.ans].color }}>“{r.w}” → {SOUNDS[r.ans].emoji} {SOUNDS[r.ans].animal} {SOUNDS[r.ans].ipa}</div>}
      <div className="dp-choices">
        {opts.map(s => (
          <button key={s} className={'dp-choice' + (pick && s === r.ans ? ' is-right' : '') + (pick === s && s !== r.ans ? ' is-wrong' : '')} style={{ ['--c' as any]: SOUNDS[s].color, background: SOUNDS[s].bg }} onClick={() => choose(s)}>
            <div style={{ fontSize: 64 }}>{SOUNDS[s].emoji}</div>
            <Side snd={s} t={t} size={170} label={false} />
            <b>{SOUNDS[s].animal} {SOUNDS[s].ipa}</b>
          </button>
        ))}
      </div>
    </div>
  );
}
/* Tongue Detective: look at the mouth (side + front), pick the animal */
function Detective({ ctx }: { ctx: GameCtx }) {
  const N = 10;
  const mk = () => Array.from({ length: N }, () => ORDER[Math.floor(Math.random() * ORDER.length)]);
  const [rounds, setRounds] = useState(mk), [i, setI] = useState(0), [score, setScore] = useState(0), [pick, setPick] = useState<Snd | null>(null);
  const t = useTicker(), ans = rounds[i];
  if (!ans) return <Done score={score} n={N} title="Tongue Detective" ctx={ctx} again={() => { setRounds(mk()); setI(0); setScore(0); }} />;
  const choose = (s: Snd) => {
    if (pick) return; setPick(s); const ok = s === ans; ctx.record('mouth ' + ans, ok);
    if (ok) { setScore(x => x + 1); sfx.good(); say(SOUNDS[ans].ex); } else sfx.bad();
    setTimeout(() => { setPick(null); setI(n => n + 1); }, ok ? 1200 : 2300);
  };
  return (
    <div className="dp-game">
      <div className="dp-count">{i + 1} / {N} · ⭐ {score}</div>
      <p className="ss-sub">🔍 Look at the tongue and the lips. Which animal is it?</p>
      <div className="tz-detect"><Side snd={ans} t={t} size={280} label={false} /><Front snd={ans} size={170} label={false} /></div>
      {pick && <div className="dp-reveal" style={{ color: SOUNDS[ans].color }}>{SOUNDS[ans].emoji} {SOUNDS[ans].animal}: {SOUNDS[ans].move}</div>}
      <div className="tz-animals">{ORDER.map(s => (
        <button key={s} className={'sq-opt' + (pick && s === ans ? ' is-right' : '') + (pick === s && s !== ans ? ' is-wrong' : '')} style={{ ['--c' as any]: SOUNDS[s].color }} onClick={() => choose(s)}>{SOUNDS[s].emoji}<small>{SOUNDS[s].ipa}</small></button>
      ))}</div>
    </div>
  );
}
function Games({ ctx }: { ctx: GameCtx }) {
  const [mode, setMode] = useState<'which' | 'detect'>('which'), [run, setRun] = useState(0);
  return (
    <div>
      <div className="dp-tabs">
        <button className={'dp-tab' + (mode === 'which' ? ' is-on' : '')} style={{ ['--c' as any]: SOUNDS.r.color }} onClick={() => { setMode('which'); setRun(r => r + 1); }}>👂 Which animal?</button>
        <button className={'dp-tab' + (mode === 'detect' ? ' is-on' : '')} style={{ ['--c' as any]: SOUNDS.sh.color }} onClick={() => { setMode('detect'); setRun(r => r + 1); }}>🔍 Tongue Detective</button>
      </div>
      {mode === 'which' ? <WhichAnimal key={'w' + run} ctx={ctx} /> : <Detective key={'d' + run} ctx={ctx} />}
    </div>
  );
}

export function TongueZoo({ ctx }: { ctx: GameCtx }) {
  const [stage, setStage] = useState<'song' | 'lab' | 'game'>('song'), [big, setBig] = useState(false), root = useRef<HTMLDivElement | null>(null);
  useEffect(() => { const f = () => { if (!document.fullscreenElement) setBig(false); }; document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  const toggleBig = () => { const el = root.current; if (!big) { setBig(true); el?.requestFullscreen?.().catch(() => {}); } else { setBig(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } };
  const tab = (s: typeof stage, l: string) => <button className={'dp-stab' + (stage === s ? ' is-on' : '')} onClick={() => { stopSpeech(); setStage(s); }}>{l}</button>;
  return (
    <div ref={root} className={'dp' + (big ? ' is-big' : '')} style={{ padding: 8 }}>
      <div className="dp-stabs">{tab('song', '🎵 1 Zoo Song')}{tab('lab', '🦁 2 Zoo Lab')}{tab('game', '🎮 3 Games')}
        <button className="dp-stab dp-bigbtn" onClick={toggleBig}>{big ? '✕ Normal size' : '📺 Big screen'}</button></div>
      {stage === 'song' && <Karaoke onNext={() => setStage('lab')} />}
      {stage === 'lab' && <Lab onNext={() => setStage('game')} />}
      {stage === 'game' && <Games ctx={ctx} />}
      <style>{CSS + TZ_CSS}</style>
    </div>
  );
}
const TZ_CSS = `
.rd-act{align-self:center;font-size:clamp(20px,3.4vw,34px);font-weight:900;color:#1d3557;background:#fff3c4;padding:6px 20px;border-radius:999px;box-shadow:0 4px 0 rgba(0,0,0,.15);animation:dpPop .3s}
.dp.is-big .rd-act{font-size:clamp(30px,4.6vw,64px)}
.rd-songs{display:flex;gap:6px}.rd-song{border:none;border-radius:999px;padding:6px 14px;font:inherit;font-weight:800;font-size:14px;background:rgba(255,255,255,.25);color:#fff;cursor:pointer}.rd-song.is-on{background:#fff;color:#1d3557}
.ss-lips{margin-top:8px;background:rgba(255,255,255,.85);border-radius:20px;padding:6px}
.dp.is-big .ss-lips svg{width:60%!important}
.tz-move{font-weight:900;font-size:20px;text-align:center;margin-top:6px}
.dp.is-big .tz-move{font-size:30px}
.ss-sub{font-size:17px;opacity:.8}
.tz-detect{display:flex;gap:14px;align-items:center;justify-content:center;flex-wrap:wrap;background:#fff;border-radius:26px;padding:12px;max-width:560px;margin:0 auto}
.tz-animals{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px}
.sq-opt{min-width:96px;padding:12px 16px;border-radius:22px;border:4px solid var(--c);background:#fff;color:var(--c);font:inherit;font-size:44px;font-weight:900;cursor:pointer;display:flex;flex-direction:column;align-items:center}
.sq-opt small{font-size:18px}
.sq-opt.is-right{background:#d8f5e3;border-color:#2b9348;color:#2b9348}.sq-opt.is-wrong{background:#fde2e4;border-color:#e63946;color:#e63946;animation:dpShake .4s}`;
