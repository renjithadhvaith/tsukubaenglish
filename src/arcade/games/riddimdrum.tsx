// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* 🥁 Riddim Drum (Sounds tab, every grade): Renjith's "Reggae Drum & Tongue Chant (ES Edition)".
   Sounds: /j/ yeah, /r/ riddim·rum, /p/ pum·pop, /l/ la, /n/ na (and /m/ hum).
   1) Reggae karaoke: a sung roots-reggae song (ACE-Step 1.5, scripts/colab/songs/riddimdrum.json → public/riddimdrum/song.mp3 + song.json)
      with a code-drawn mouth for each sound and a big ACTION badge (☝️ finger up, 👃 tap your nose, 🙌 hands up, 🥁 air drums, 🧊 freeze).
   2) Sound Lab: each mouth, plus the two pairs Japanese kids mix up: L vs N (same tongue spot, different air) and R vs L.
   3) Games: "Finger UP or NOSE?" (light/night…) and "Curl or Touch?" (right/light…).
   Mouths are drawn in code on purpose: AI video cannot be trusted to place the tongue. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { CSS } from './dubphonics';
import { useSong, SongLoading, loadSong, useLyricDelay, KaraokeTools } from '../lib/songload';

export type Snd = 'y' | 'r' | 'p' | 'm' | 'l' | 'n';
export const SOUNDS: Record<Snd, { ipa: string; name: string; color: string; bg: string; how: string; air: string; ja: string; ex: string }> = {
  y: { ipa: '/j/', name: 'YEAH — smile, then drop', color: '#e9a23b', bg: '#fdf1dc', how: 'Big smile, tongue high like “ee”… then drop your chin for “eh”.', air: 'Voice on the whole time. Don’t say “i-e” — slide!', ja: 'ニコッと「イ」の形から、あごをストンと下げて「エ」', ex: 'yeah' },
  r: { ipa: '/r/', name: 'R — curl it back', color: '#d35400', bg: '#fdebd9', how: 'Pull your tongue BACK. The tip touches NOTHING. Lips a little round.', air: 'Not a tap (that is Japanese ら) and no rolling!', ja: '舌はどこにもつけない。うしろへ引いて、くちびるを少し丸く', ex: 'rum' },
  p: { ipa: '/p/', name: 'P — lip pop', color: '#f15bb5', bg: '#fde6f3', how: 'Close your lips tight… then POP them open.', air: 'A little puff of air — feel it on your hand!', ja: 'くちびるをとじて、パッとはじく', ex: 'pum' },
  m: { ipa: '/m/', name: 'M — lips hum', color: '#8e44ad', bg: '#f1e6f7', how: 'Lips closed. Hum!', air: 'The air goes out through your NOSE.', ja: 'くちびるをとじて、鼻から「ンー」', ex: 'hum' },
  l: { ipa: '/l/', name: 'L — tongue UP', color: '#2a9d8f', bg: '#e3f6f2', how: 'Tongue tip UP on the bump behind your top teeth.', air: 'Air flows out around the SIDES of your tongue. Sing it!', ja: '舌先を上の歯のうらにつけたまま、横から声を出す', ex: 'la' },
  n: { ipa: '/n/', name: 'N — nose hum', color: '#4361ee', bg: '#e6ebfd', how: 'SAME tongue spot as L: tip up behind your top teeth.', air: 'But the air goes out through your NOSE. Hum!', ja: 'Lと同じ場所。でも息は鼻から', ex: 'na' },
};

/* must match the lyrics in scripts/colab/songs/riddimdrum.json (without the [section] tags) */
export const LYRICS: { part: string; lines: string[] }[] = [
  { part: 'Intro', lines: ['One, two... reggae groove!', "Ready? Let's move! Move... move..."] },
  { part: 'Verse', lines: ['Big smile! Drop your chin!', 'Let the sunny music in!', 'Hands up high, feel the beat,', 'Bounce your knees and tap your feet!', 'Yeah-yeah-yeah! Yeah-yeah-yeah!', 'Say it loud and clear!', 'Yeah-yeah-yeah! Yeah-yeah-yeah!', 'Everybody cheer!'] },
  { part: 'Air drums', lines: ['Grab your sticks! Play the drum!', 'Tap your tongue, pop your lips, here we come!', 'Riddim-pum-pum! Tap-tap, pop-pop!', 'Rum-pum-pum! Curl it back, pop-pop!', 'Riddim-pum-pum-pum-pum!', 'STOP!'] },
  { part: 'Chorus', lines: ['Tongue tip up behind your top teeth!', 'Sing it out to the reggae beat:', 'La-la-la, la-la-la-la!', 'Same spot, now hum it through your nose,', 'Wiggle your shoulders, wiggle your toes:', 'Na-na-na, na-na-na-na!', 'La-la-la! Na-na-na! Yeah-yeah-yeah!'] },
  { part: 'My turn, your turn', lines: ['My turn! Listen! Your turn!', 'Yeah-yeah-yeah! Yeah-yeah-yeah!', 'Riddim-pum-pum! Riddim-pum-pum!', 'La-la-la! La-la-la!', 'Na-na-na! Na-na-na!', 'All together!', 'Riddim-pum-pum, rum-pum-pum, la-la-la, YEAH!'] },
  { part: 'Outro', lines: ['Riddim-pum-pum... pum-pum...', 'La-la-la... la-la...', 'Yeah-yeah-yeah... yeah...', 'BOOM!'] },
];
type Sec = { part: string; lines: string[] };
const AIR_2: Sec = { part: 'Air drums', lines: ['Grab your sticks! Play the drum!', 'Tap your tongue, pop your lips, here we come!', 'Riddim-pum-pum! Tap-tap, pop-pop!', 'Rum-pum-pum! Pum-pum-pum!', 'Curl it back, pop-pop! Oh-oh-oh-oh-oh-oh-oh-oh!', 'STOP!'] };
const FINALE: Sec[] = [
  { part: 'All together', lines: ['Riddim-pum-pum, rum-pum-pum, la-la-la, YEAH!', 'Riddim-pum-pum, la-la-la-la, YEAH!', 'Riddim-pum-pum, rum-pum-pum, la-la-la-la, YEAH!'] },
  { part: 'Outro', lines: ['Riddim-pum-pum... pum-pum...', 'La-la-la-la...', 'Yeah-yeah-yeah...', 'BOOM!'] },
];
/* what each take actually sings, word for word (Renjith liked both, so the class picks one by mood) */
export const SONGS: { id: string; name: string; src: string; words: string; sung: Sec[] }[] = [
  { id: '1', name: 'Song 1', src: '/riddimdrum/song1.mp3', words: '/riddimdrum/song1.json', sung: [
    LYRICS[0],
    { part: 'Verse', lines: ['Big smile! Drop your chin!', 'Let the sunny music in!', 'Hands up high, feel the beat,', 'Bounce your knees and tap your feet!', 'Yeah-yeah-yeah! Yeah-yeah-yeah! Yeah-yeah-yeah!', 'Say it loud and clear!', 'Yeah-yeah-yeah! Yeah-yeah-yeah!', 'Everybody...'] },
    { part: 'Air drums', lines: ['Grab your sticks! Play the drum!', 'Grab your sticks! Play the drum!', 'Tap your tongue, pop your lips, here we come!', 'Riddim-pum-pum! Tap-tap, pop-pop!', 'Rum-pum-pum! Curl it back, pop-pop!', 'Riddim-pum-pum-pum-pum!', 'STOP!'] },
    { part: 'Chorus', lines: ['Tongue tip up behind your top teeth!', 'Sing it out to the reggae beat:', 'La-la-la-la! La-la-la-la!', 'Same spot, now hum it through your nose,', 'Wiggle your shoulders, wiggle your toes:', 'Na-na-na! Na-na-na-na-na!', 'La-la-la! Yeah-yeah-yeah-yeah! Yeah-yeah-yeah!'] },
    { part: 'My turn, your turn', lines: ['My turn! Listen! Your turn!', 'Yeah-yeah-yeah! Yeah-yeah-yeah! Yeah-yeah-yeah!', 'Riddim-pum-pum! Riddim-pum-pum!', 'La-la-la! La-la-la!', 'Na-na-na! Na-na!', 'All together!'] },
    ...FINALE] },
  { id: '2', name: 'Song 2', src: '/riddimdrum/song2.mp3', words: '/riddimdrum/song2.json', sung: [
    { part: 'Intro', lines: ['One, two... reggae groove!', "Ready? Let's move! Move... move!"] },
    { part: 'Verse', lines: ['Big smile! Drop your chin!', 'Let the sunny music in!', 'Hands up high, feel the beat,', 'Bounce your knees and tap your feet!', 'Yeah-yeah-yeah! Yeah-yeah-yeah! Yeah-yeah-yeah!', 'Say it loud and clear!', 'Yeah-yeah-yeah! Yeah-yeah-yeah! Yeah-yeah-yeah!', 'Everybody cheer!'] },
    AIR_2,
    { part: 'Chorus', lines: ['Tongue tip up behind your top teeth!', 'Sing it out to the reggae beat:', 'La-la-la-la!', 'Now hum it through your nose,', 'Wiggle your shoulders, wiggle your toes:', 'Na-na-na! Na-na-na-na!', 'La-la-la! Na-na-na! Yeah-yeah-yeah!'] },
    { part: 'My turn, your turn', lines: ['Yeah-yeah-yeah!', 'My turn! Listen! Your turn!', 'Yeah-yeah-yeah! Yeah-yeah-yeah!', 'Riddim-pum-pum! Riddim-pum-pum!', 'La-la-la-la-la! La-la-la-la!', 'Yeah-yeah-yeah! Yeah-yeah-yeah! Yeah-yeah-yeah!', 'Riddim-pum-pum! Riddim-pum-pum!', 'La-la-la! La-la-la!', 'Na-na-na! Na-na! Na-na-na!', 'All together!'] },
    { part: 'All together', lines: ['Riddim-pum-pum, rum-pum-pum, la-la-la, yeah-yeah-yeah!', 'Rum-pum-pum! Rum-pum-pum! La-la-la, la-la-la!', 'Yeah-yeah-yeah! Yeah-yeah-yeah!', 'BOOM!'] },
  ] },
];
const linesOf = (sung: Sec[]) => sung.flatMap(sec => sec.lines.map(l => ({ l, part: sec.part })));

/* the action to do on a line (shown as a big badge, never sung) */
export function actionOf(line: string): string | null {
  const l = line.toLowerCase();
  if (/^stop/.test(l)) return '🧊 FREEZE!';
  if (/la-la/.test(l) && /na-na/.test(l)) return '☝️ UP · 👃 NOSE · 🙌 HANDS!';
  if (/la-la/.test(l)) return '☝️ Finger UP!';
  if (/na-na|through your nose/.test(l)) return '👃 Tap your NOSE!';
  if (/yeah/.test(l)) return '🙌 Hands UP!';
  if (/riddim|rum-pum|sticks/.test(l)) return '🥁 Air drums!';
  if (/curl it back/.test(l)) return '🌀 Curl your tongue back!';
  if (/bounce your knees/.test(l)) return '🦵 Bounce & tap!';
  if (/hands up/.test(l)) return '🙌 Hands up high!';
  if (/wiggle/.test(l)) return '💃 Wiggle!';
  if (/smile/.test(l)) return '😁 Smile… then drop!';
  if (/my turn/.test(l)) return '👂 Listen… then echo!';
  if (/boom/.test(l)) return '💥 BOOM-CRASH!';
  return null;
}

const ALIAS: Record<string, string> = { yea: 'yeah', ya: 'yeah', yeh: 'yeah', yay: 'yeah', ridim: 'riddim', riddem: 'riddim', lah: 'la', nah: 'na', pom: 'pum', pam: 'pum', bum: 'pum', rhum: 'rum', rom: 'rum', riddin: "riddim", "riddin'": 'riddim', riddance: 'riddim', reading: 'riddim', pretty: 'riddim', pump: 'pum', curly: 'curl', tout: 'tap', yarn: 'turn', hump: 'hum', rhythm: 'riddim' };
const norm = (w: string) => { const n = w.toLowerCase().replace(/[^a-z']/g, ''); return ALIAS[n] || n; };
/** the target sound of a sung piece (null = an ordinary word) */
export function sndOf(raw: string): Snd | null {
  const w = norm(raw);
  if (w === 'yeah') return 'y';
  if (w === 'riddim' || w === 'rum') return 'r';
  if (w === 'pum' || w === 'pop') return 'p';
  if (w === 'hum') return 'm';
  if (w === 'la') return 'l';
  if (w === 'na') return 'n';
  return null;
}
type Tok = { w: string; line: number; s: number };
/* split on spaces AND hyphens so "Riddim-pum-pum!" lights up piece by piece, as Whisper hears it */
export function buildToks(words: { w: string; s: number }[] | null, sung: Sec[] = SONGS[0].sung) {
  const toks: Tok[] = []; let li = 0;
  sung.forEach(sec => sec.lines.forEach(l => { l.split(' ').forEach(w => w.split(/(?<=-)/).forEach(p => toks.push({ w: p, line: li, s: -1 }))); li++; }));
  if (words) {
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

/* ---------- the mouth: side view with lips, teeth, tongue, nose and air ---------- */
export function Mouth({ snd, t, size = 300, label = true }: { snd: Snd | null; t: number; size?: number; label?: boolean }) {
  const S = snd ? SOUNDS[snd] : null, c = S?.color || '#adb5bd';
  const beat = (Math.sin(t * 7) + 1) / 2;                           // 0..1, for the moving sounds
  const closed = snd === 'm' || (snd === 'p' && beat > .45);         // lips shut
  const jaw = snd === 'y' ? 6 + beat * 18 : snd === 'r' ? 9 : snd === 'l' ? 12 : snd === 'n' ? 8 : closed ? 0 : snd === 'p' ? 10 : 6;
  // tongue tip (x, y) and hump (hx, hy)
  const T = snd === 'y' ? { x: 88, y: 104 + beat * 12, hx: 122, hy: 97 + beat * 14 }      // high and front ("ee"), then down
    : snd === 'r' ? { x: 104, y: 99, hx: 140, hy: 112 }                                     // tip curled up and back, touching nothing
    : snd === 'l' || snd === 'n' ? { x: 82, y: 90, hx: 122, hy: 106 }                         // tip ON the bump
    : { x: 90, y: 112 + jaw * .5, hx: 128, hy: 106 + jaw * .5 };
  const lowY = 118 + jaw;
  const nose = snd === 'm' || snd === 'n';
  return (
    <svg viewBox="0 0 250 204" width={size} style={{ maxWidth: '100%', display: 'block', margin: '0 auto', borderRadius: 26, background: S?.bg || '#f1f3f5', transition: 'background .25s' }}>
      {/* head, nose and palate */}
      <path d="M34 40 Q120 6 200 50 L206 96 Q180 86 150 84 Q120 82 96 86 L80 90 Q66 70 34 40Z" fill="#f2c9a0" />
      <path d="M40 40 Q22 50 18 62 Q26 68 40 66Z" fill="#e8b88f" />
      <path d="M80 92 Q86 84 96 86 Q130 80 168 88 Q190 94 200 104" fill="none" stroke="#b5654a" strokeWidth="5" strokeLinecap="round" />
      <circle cx="86" cy="88" r="4" fill={snd === 'l' || snd === 'n' ? c : '#b5654a'} />
      {label && <text x="92" y="76" fontSize="9" fill="#8a4a35">↙ bump behind teeth</text>}
      {/* upper teeth */}
      <path d="M56 88 L74 88 L73 104 Q65 108 57 104Z" fill="#fff" stroke="#c9c9c9" strokeWidth="1.5" />
      {/* lower jaw and teeth */}
      <g transform={`translate(0 ${jaw})`}>
        <path d="M36 122 Q40 168 110 176 Q170 178 204 132 L200 112 Q170 124 130 124 Q90 124 70 116Z" fill="#f2c9a0" stroke="#d29b6c" strokeWidth="2" />
        <path d="M58 106 Q66 103 73 106 L72 120 L59 120Z" fill="#fff" stroke="#c9c9c9" strokeWidth="1.5" />
      </g>
      {/* tongue */}
      <path d={`M200 ${lowY + 4} Q${T.hx + 34} ${T.hy - 4} ${T.hx} ${T.hy} Q${T.x + 14} ${T.y - 6} ${T.x} ${T.y} Q${T.x + 6} ${T.y + 10} ${T.x + 30} ${lowY + 2} Q150 ${lowY + 8} 200 ${lowY + 4}Z`}
        fill="#ef6f8f" stroke="#c2456a" strokeWidth="2.5" style={{ transition: 'all .12s' }} />
      {snd === 'r' && <path d="M104 99 q4 -8 12 -6" fill="none" stroke="#c2456a" strokeWidth="3" strokeLinecap="round" />}
      {/* lips: spread (y), round and forward (r), shut (m, p), or relaxed */}
      {closed ? (
        <path d={`M42 80 Q28 92 34 ${108 + jaw / 2} Q30 ${118 + jaw} 40 ${124 + jaw} L60 ${118 + jaw} L60 90Z`} fill="#e57373" stroke="#c75454" strokeWidth="1.5" />
      ) : (<>
        <path d={snd === 'r' ? 'M36 80 Q20 88 26 98 L58 97 Q60 86 50 80Z' : snd === 'y' ? 'M44 80 Q36 86 40 94 L60 96 Q62 86 54 80Z' : 'M40 78 Q30 84 34 94 L60 96 Q62 86 52 80Z'} fill="#e57373" />
        <g transform={`translate(0 ${jaw})`}><path d={snd === 'r' ? 'M28 122 Q18 112 30 106 L60 110 Q62 120 52 124Z' : snd === 'y' ? 'M40 120 Q34 112 42 106 L60 110 Q62 120 54 124Z' : 'M34 120 Q28 112 38 106 L60 110 Q62 120 52 124Z'} fill="#e57373" /></g>
      </>)}
      {/* front teeth on top of the tongue */}
      {!closed && <path d="M56 88 L74 88 L73 104 Q65 108 57 104Z" fill="#fff" stroke="#c9c9c9" strokeWidth="1.5" />}
      {/* air */}
      {nose && [0, 1, 2].map(i => <path key={i} d={`M30 ${62 - i * 5} q-6 -8 -12 -14`} fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeDasharray="5 5" strokeDashoffset={-t * 40 - i * 4} />)}
      {nose && label && <text x="4" y="30" fontSize="12" fill={c} fontWeight="900">👃 air out the nose</text>}
      {snd === 'l' && [0, 1].map(i => <path key={i} d={`M120 ${116 + i * 8} Q90 ${122 + i * 8} 40 ${112 + i * 8}`} fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeDasharray="6 6" strokeDashoffset={-t * 40 - i * 4} opacity=".8" />)}
      {snd === 'l' && label && <text x="4" y="170" fontSize="11" fill={c} fontWeight="900">air around the sides →</text>}
      {snd === 'p' && !closed && <text x="4" y="112" fontSize="20" fill={c} fontWeight="900">pop!</text>}
      {snd === 'y' && label && <text x="4" y="172" fontSize="15" fill={c} fontWeight="900">{beat < .4 ? '😁 smile…' : '…drop!'}</text>}
      {snd === 'r' && label && <text x="96" y="58" fontSize="11" fill={c} fontWeight="900">tip touches nothing ↓</text>}
      {/* voice buzz: all of these sounds are voiced except P */}
      {snd && snd !== 'p' && <path d="M214 150 l4 -6 l4 6 l4 -6 l4 6 l4 -6" fill="none" stroke={c} strokeWidth="3" transform={`translate(${Math.sin(t * 30) * 1.5} 0)`} />}
      {snd && snd !== 'p' && label && <text x="203" y="168" fontSize="9" fill={c} fontWeight="700">voice on</text>}
      {S && label && <text x="125" y="198" fontSize="15" textAnchor="middle" fill={c} fontWeight="900">{S.ipa} {S.name}</text>}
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
  const [si, setSi] = useState(() => { try { return +(localStorage.getItem('riddim-song') || 0) || 0; } catch { return 0; } });
  const song = SONGS[si] || SONGS[0], ALL_LINES = useMemo(() => linesOf(song.sung), [si]);
  const audio = useRef<HTMLAudioElement | null>(null), lyric = useLyricDelay();
  const [words, setWords] = useState<any[] | null>(null), [ok, setOk] = useState(true), [playing, setPlaying] = useState(false), [t, setT] = useState(0);
  const tick = useTicker(), sl = useSong(song.src);
  // once this song is here, quietly fetch the other one too, so switching songs is instant
  useEffect(() => { if (sl.url) SONGS.forEach(x => loadSong(x.src)); }, [sl.url]);
  useEffect(() => { setWords(null); fetch(song.words).then(r => r.ok ? r.json() : null).then(setWords).catch(() => setWords(null)); }, [si]);
  const pickSong = (i: number) => { audio.current?.pause(); setPlaying(false); setT(0); setSi(i); try { localStorage.setItem('riddim-song', String(i)); } catch { /* private mode */ } };
  useEffect(() => { let raf = 0; const f = () => { if (audio.current) setT(Math.max(0, audio.current.currentTime - lyric.ref.current)); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []);
  useEffect(() => () => { audio.current?.pause(); }, []);
  const { toks, lineStart } = useMemo(() => buildToks(words, song.sung), [words, si]);
  let cur = -1; lineStart.forEach((s, i) => { if (s != null && t >= s - .05) cur = i; });
  if (!playing && t === 0) cur = -1;
  const show = Math.max(0, cur), sec = ALL_LINES[show];
  let snd: Snd | null = null;
  for (const x of toks) { if (x.s >= 0 && x.s <= t && t - x.s < 1.2) { const s = sndOf(x.w); if (s) snd = s; } }
  if (!playing) snd = null;
  const act = playing && cur >= 0 ? actionOf(sec.l) : null;
  const stop = act === '🧊 FREEZE!';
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
    <div className={'dp-stage' + (stop ? ' is-stop' : '')} style={{ background: snd ? SOUNDS[snd].bg : undefined }}>
      {!sl.url && <SongLoading pct={sl.pct} failed={sl.failed} retry={sl.retry} icon="🥁" />}
      <audio ref={audio} src={sl.url || undefined} key={song.src} preload="auto" onLoadedMetadata={() => { setT(0); setOk(true); }} onEnded={() => { setPlaying(false); setT(0); }} onError={() => setOk(false)} />
      <div className="dp-top">
        <span className="dp-part">{cur < 0 ? '🥁 Riddim Drum' : sec.part}</span>
        <div className="rd-songs">{SONGS.map((x, i) => <button key={x.id} className={'rd-song' + (i === si ? ' is-on' : '')} onClick={() => pickSong(i)}>🎵 {x.name}</button>)}</div>
        <div className="dp-legend">{(Object.keys(SOUNDS) as Snd[]).map(k => <span key={k} style={{ background: SOUNDS[k].color, opacity: snd && snd !== k ? .35 : 1 }}>{SOUNDS[k].ipa}</span>)}</div>
      </div>
      <div className="dp-body">
        <div className={'dp-mouth' + (snd ? ' is-on' : '')}><Mouth snd={snd} t={tick} size={260} /></div>
        <div className="dp-lyrics">
          {act && !stop && <div className="rd-act" key={act}>{act}</div>}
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
      {stop && <div className="dp-freeze">🧊 FREEZE!</div>}
    </div>
  );
}

/* ---------- 2) Sound Lab ---------- */
function Lab({ onNext }: { onNext: () => void }) {
  const [snd, setSnd] = useState<Snd>('l'), t = useTicker(), S = SOUNDS[snd];
  return (
    <div className="dp-lab">
      <div className="dp-tabs">{(Object.keys(SOUNDS) as Snd[]).map(k => <button key={k} className={'dp-tab' + (k === snd ? ' is-on' : '')} style={{ ['--c' as any]: SOUNDS[k].color }} onClick={() => { setSnd(k); say(SOUNDS[k].ex); }}>{SOUNDS[k].ipa} {SOUNDS[k].name.split(' — ')[0]}</button>)}</div>
      <div className="dp-labcard" style={{ background: S.bg, borderColor: S.color }}>
        <Mouth snd={snd} t={t} size={320} />
        <div className="dp-how">
          <h3 style={{ color: S.color }}>{S.ipa} {S.name}</h3>
          <p>👅 {S.how}</p><p>💨 {S.air}</p><p className="dp-ja">{S.ja}</p>
          <button className="dp-pill" onClick={() => say(S.ex)}>🔊 Hear “{S.ex}”</button>
        </div>
      </div>
      <div className="dp-vs">
        <div><Mouth snd="l" t={t} size={160} label={false} /><b style={{ color: SOUNDS.l.color }}>LA: tip UP, air round the sides ☝️</b></div>
        <div className="dp-vsx">VS</div>
        <div><Mouth snd="n" t={t} size={160} label={false} /><b style={{ color: SOUNDS.n.color }}>NA: same spot, air out the NOSE 👃</b></div>
      </div>
      <div className="dp-vs">
        <div><Mouth snd="r" t={t} size={160} label={false} /><b style={{ color: SOUNDS.r.color }}>R: curl BACK, touch nothing 🌀</b></div>
        <div className="dp-vsx">VS</div>
        <div><Mouth snd="l" t={t} size={160} label={false} /><b style={{ color: SOUNDS.l.color }}>L: tip TOUCHES the bump ☝️</b></div>
      </div>
      <p className="rd-note">🇯🇲 “Riddim” is how Jamaica says <b>rhythm</b> — the beat of a reggae song!</p>
      <div style={{ textAlign: 'center', marginTop: 16 }}><button className="dp-go" onClick={onNext}><span>🎮</span> Play: Finger UP or NOSE? <span>→</span></button></div>
    </div>
  );
}

/* ---------- 3) Games ---------- */
export const LN: [string, string][] = [['light', 'night'], ['low', 'no'], ['lead', 'need'], ['lock', 'knock'], ['line', 'nine'], ['lap', 'nap'], ['lot', 'not'], ['lit', 'knit']];
export const RL: [string, string][] = [['right', 'light'], ['rock', 'lock'], ['red', 'led'], ['read', 'lead'], ['grass', 'glass'], ['fry', 'fly'], ['rain', 'lane'], ['road', 'load']];
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - .5);
/** 10 rounds: [word, which sound it shows] from a list of pairs (first word = first sound) */
export function makeRounds(pairs: [string, string][], a: Snd, b: Snd, n = 10): [string, Snd][] {
  return shuffle(pairs.flatMap(p => [[p[0], a], [p[1], b]] as [string, Snd][])).slice(0, n);
}
function Streak({ n }: { n: number }) {
  if (n < 3) return null;
  return <div className="dp-streak">{n >= 5 ? '🔥🔥 ' : '🔥 '}{n} in a row!{n >= 5 ? ' RIDDIM MASTER!' : ''}</div>;
}
function Done({ score, n, title, again, ctx }: any) {
  useEffect(() => { if (score >= n - 1) sfx.win(); }, []);
  return (
    <div className="dp-done">
      <div style={{ fontSize: 60 }}>{score >= n - 1 ? '🥁🏆' : '🥁'}</div>
      <h2>{score} / {n}</h2>
      <p>{score >= n - 1 ? 'Riddim master! Your tongue knows the beat!' : 'Nice try! Play again and beat your score!'}</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <button className="dp-pill" onClick={again}>🔁 Again</button>
        <button className="dp-pill" onClick={() => ctx.finish(score, n, { title })}>✅ Finish</button>
      </div>
    </div>
  );
}
const LABEL: Record<string, string> = { l: '☝️ FINGER UP (L)', n: '👃 NOSE (N)', r: '🌀 CURL BACK (R)' };
const TIP: Record<string, string> = { l: 'tip UP, air round the sides', n: 'air out the NOSE', r: 'tongue back, touches nothing' };
function PairGame({ ctx, pairs, a, b, title }: { ctx: GameCtx; pairs: [string, string][]; a: Snd; b: Snd; title: string }) {
  const N = 10;
  const [rounds, setRounds] = useState(() => makeRounds(pairs, a, b, N));
  const [i, setI] = useState(0), [score, setScore] = useState(0), [streak, setStreak] = useState(0), [pick, setPick] = useState<Snd | null>(null);
  const t = useTicker(), r = rounds[i];
  useEffect(() => { if (r) setTimeout(() => say(r[0]), 350); }, [i]);
  if (!r) return <Done score={score} n={N} title={title} ctx={ctx} again={() => { setRounds(makeRounds(pairs, a, b, N)); setI(0); setScore(0); setStreak(0); }} />;
  const [w, ans] = r;
  const choose = (s: Snd) => {
    if (pick) return; setPick(s); const ok = s === ans; ctx.record(w, ok);
    if (ok) { setScore(x => x + 1); setStreak(x => x + 1); sfx.good(); } else { setStreak(0); sfx.bad(); }
    setTimeout(() => { setPick(null); setI(n => n + 1); }, ok ? 1000 : 2200);
  };
  return (
    <div className="dp-game">
      <div className="dp-count">{i + 1} / {N} · ⭐ {score}</div>
      <Streak n={streak} />
      <button className="dp-listen" onClick={() => say(w)}>🔊 Listen again</button>
      {pick && <div className="dp-reveal" style={{ color: SOUNDS[ans].color }}>“{w}” → {SOUNDS[ans].ipa} {TIP[ans]}</div>}
      <div className="dp-choices">
        {[a, b].map(s => (
          <button key={s} className={'dp-choice' + (pick && s === ans ? ' is-right' : '') + (pick === s && s !== ans ? ' is-wrong' : '')} style={{ ['--c' as any]: SOUNDS[s].color, background: SOUNDS[s].bg }} onClick={() => choose(s)}>
            <Mouth snd={s} t={t} size={180} label={false} />
            <b>{LABEL[s]}</b>
          </button>
        ))}
      </div>
    </div>
  );
}
function Games({ ctx }: { ctx: GameCtx }) {
  const [mode, setMode] = useState<'ln' | 'rl'>('ln'), [run, setRun] = useState(0);
  return (
    <div>
      <div className="dp-tabs">
        <button className={'dp-tab' + (mode === 'ln' ? ' is-on' : '')} style={{ ['--c' as any]: SOUNDS.l.color }} onClick={() => { setMode('ln'); setRun(r => r + 1); }}>☝️👃 Finger UP or NOSE?</button>
        <button className={'dp-tab' + (mode === 'rl' ? ' is-on' : '')} style={{ ['--c' as any]: SOUNDS.r.color }} onClick={() => { setMode('rl'); setRun(r => r + 1); }}>🌀☝️ Curl or Touch?</button>
      </div>
      {mode === 'ln'
        ? <PairGame key={'l' + run} ctx={ctx} pairs={LN} a="l" b="n" title="Finger UP or NOSE?" />
        : <PairGame key={'r' + run} ctx={ctx} pairs={RL} a="r" b="l" title="Curl or Touch?" />}
    </div>
  );
}

export function RiddimDrum({ ctx }: { ctx: GameCtx }) {
  const [stage, setStage] = useState<'song' | 'lab' | 'game'>('song'), [big, setBig] = useState(false), root = useRef<HTMLDivElement | null>(null);
  useEffect(() => { const f = () => { if (!document.fullscreenElement) setBig(false); }; document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  const toggleBig = () => { const el = root.current; if (!big) { setBig(true); el?.requestFullscreen?.().catch(() => {}); } else { setBig(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } };
  const tab = (s: typeof stage, l: string) => <button className={'dp-stab' + (stage === s ? ' is-on' : '')} onClick={() => { stopSpeech(); setStage(s); }}>{l}</button>;
  return (
    <div ref={root} className={'dp' + (big ? ' is-big' : '')} style={{ padding: 8 }}>
      <div className="dp-stabs">{tab('song', '🥁 1 Reggae Song')}{tab('lab', '👄 2 Sound Lab')}{tab('game', '🎮 3 Games')}
        <button className="dp-stab dp-bigbtn" onClick={toggleBig}>{big ? '✕ Normal size' : '📺 Big screen'}</button></div>
      {stage === 'song' && <Karaoke onNext={() => setStage('lab')} />}
      {stage === 'lab' && <Lab onNext={() => setStage('game')} />}
      {stage === 'game' && <Games ctx={ctx} />}
      <style>{CSS + RD_CSS}</style>
    </div>
  );
}
const RD_CSS = `
.rd-act{align-self:center;font-size:clamp(20px,3.4vw,34px);font-weight:900;color:#1d3557;background:#fff3c4;padding:6px 20px;border-radius:999px;box-shadow:0 4px 0 rgba(0,0,0,.15);animation:dpPop .3s}
.dp.is-big .rd-act{font-size:clamp(30px,4.6vw,64px)}
.rd-songs{display:flex;gap:6px}.rd-song{border:none;border-radius:999px;padding:6px 14px;font:inherit;font-weight:800;font-size:14px;background:rgba(255,255,255,.25);color:#fff;cursor:pointer}.rd-song.is-on{background:#fff;color:#1d3557}
.dp.is-big .rd-song{font-size:20px;padding:8px 18px}
.rd-note{text-align:center;font-size:16px;margin-top:14px}`;
