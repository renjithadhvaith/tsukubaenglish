// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* 🦘 Y Jump Party! (Song Hub, every grade): the /j/ sound of Y as a funk-pop sing-and-move song.
   Song: Google Lyria 4 in AI Studio (17 Dec 2026, Renjith's renbol2025 account) → public/yjump/song.mp3.
   Video (📺): public/yjump/video.mp4, 720p, made in code by Antigravity with cinecode from these pictures + song.json.
   Pictures: Google Flow, Nano Banana 3 images only (no video credits), project "Dec 17 - 20:10" → public/yjump/*.webp.
   Timing (18 Dec): Demucs vocals stem + stable-ts align() of these exact lyrics (Antigravity, on Renjith's PC) →
   public/yjump/song.json, one {w,s,e} per word piece (line words, then echo words). LINES[].t = first word − 0.1 s.
   Kids stand up, shout the echoes, FREEZE in the break and JUMP on the drop. Y words light up and bounce. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { useSong, SongLoading, useLyricDelay, KaraokeTools } from '../lib/songload';

export type Act = 'stand' | 'shout' | 'jump' | 'freeze' | 'yawn' | 'spin' | null;
export const ACTS: Record<Exclude<Act, null>, { icon: string; label: string; ja: string; c: string }> = {
  stand: { icon: '🧍', label: 'STAND UP!', ja: 'たって！', c: '#2a9d8f' },
  shout: { icon: '📣', label: 'Shout it back!', ja: 'おおきな こえで！', c: '#e63946' },
  jump: { icon: '🦘', label: 'JUMP!', ja: 'ジャンプ！', c: '#fb8500' },
  freeze: { icon: '🥶', label: 'FREEZE!', ja: 'ストップ！うごかない！', c: '#3a86ff' },
  yawn: { icon: '🥱', label: 'Big yawn!', ja: 'あくび！', c: '#8338ec' },
  spin: { icon: '🌀', label: 'Spin your yo-yo!', ja: 'ヨーヨーを まわそう！', c: '#ffb703' },
};
/* sung lines, in order. echo = what the kids shout back; pic = public/yjump/<pic>.webp; t = start time in the mp3 (s) */
export const LINES: { part: string; line: string; echo?: string; pic: string; act: Act; t: number }[] = [
  { part: 'Intro', line: 'Everybody stand up!', pic: 'standup', act: 'stand', t: 1.28 },
  { part: 'Intro', line: 'Ready? Y says yuh, yuh, yuh!', pic: 'bigy', act: 'shout', t: 3.02 },
  { part: 'Verse 1', line: 'Yellow yo-yo, spin it round!', echo: 'Yo-yo!', pic: 'yoyo', act: 'spin', t: 7.66 },
  { part: 'Verse 1', line: 'Yummy yogurt, yum yum yum!', echo: 'Yum!', pic: 'yogurt', act: 'shout', t: 12 },
  { part: 'Verse 1', line: 'A big yak in the snow!', echo: 'Yak!', pic: 'yak', act: 'shout', t: 15.56 },
  { part: 'Verse 1', line: 'Yuh, yuh, yuh, here we go!', pic: 'yes', act: 'shout', t: 19.78 },
  { part: 'Chorus', line: 'Y, Y, what do you say?', echo: 'Yuh, yuh, yuh!', pic: 'bigy', act: 'shout', t: 23.74 },
  { part: 'Chorus', line: 'Jump up high and shout hooray!', pic: 'jump', act: 'jump', t: 30.24 },
  { part: 'Chorus', line: 'Yes! Yeah!', echo: 'Yes! Yeah!', pic: 'yes', act: 'shout', t: 31.74 },
  { part: 'Chorus', line: 'Y Groove, all day!', pic: 'bigy', act: 'jump', t: 35.92 },
  { part: 'Verse 2', line: 'Yawn like a lion, aaah!', echo: 'Yawn!', pic: 'lion', act: 'yawn', t: 39.14 },
  { part: 'Verse 2', line: 'Yell hello across the yard!', echo: 'Yell!', pic: 'yell', act: 'shout', t: 42.96 },
  { part: 'Verse 2', line: 'Yarn for the kitty, roll it far!', pic: 'yarn', act: null, t: 46.8 },
  { part: 'Verse 2', line: "Yuh, yuh, yuh, you're a star!", pic: 'star', act: 'shout', t: 50.58 },
  { part: 'Chorus', line: 'Y, Y, what do you say?', echo: 'Yuh, yuh, yuh!', pic: 'bigy', act: 'shout', t: 54.52 },
  { part: 'Chorus', line: 'Jump up high and shout hooray!', pic: 'jump', act: 'jump', t: 58.44 },
  { part: 'Chorus', line: 'Yes! Yeah!', echo: 'Yes! Yeah!', pic: 'yes', act: 'shout', t: 62.18 },
  { part: 'Chorus', line: 'Y Groove, all day!', pic: 'bigy', act: 'jump', t: 66.98 },
  { part: 'Break', line: 'Freeze!', pic: 'freeze', act: 'freeze', t: 70.54 },
  { part: 'Break', line: 'JUMP!', pic: 'jump', act: 'jump', t: 73.66 },
  { part: 'Final chorus', line: 'Y, Y, what do you say?', echo: 'Yuh, yuh, yuh!', pic: 'bigy', act: 'shout', t: 75.6 },
  { part: 'Final chorus', line: 'Jump up high and shout hooray!', pic: 'jump', act: 'jump', t: 79.74 },
  { part: 'Final chorus', line: 'Yes! Yeah!', echo: 'Yes! Yeah!', pic: 'yes', act: 'shout', t: 83.52 },
  { part: 'Final chorus', line: 'Y Groove, all day!', pic: 'bigy', act: 'jump', t: 88.26 },
];
export const PICS = [...new Set(LINES.map(l => l.pic))];
export const BPM = 123;
type W = { w: string; s: number };
/** each line's word pieces (line words, then echo words) with their sung start, read in order from song.json */
export function lineWords(words: W[] | null): { line: number[]; echo: number[] }[] {
  const nm = (w: string) => w.toLowerCase().replace(/[^a-z']/g, '');
  let k = 0;
  return LINES.map(L => {
    const take = (text?: string) => (text ? text.split(' ') : []).map(tok => {
      let first = -1;
      for (const p of tok.split(/(?<=-)/)) { if (words && k < words.length && nm(words[k].w) === nm(p)) { if (first < 0) first = words[k].s; k++; } }
      return first;
    });
    return { line: take(L.line), echo: take(L.echo) };
  });
}
/** a word whose Y makes the /j/ sound (yes, yo-yo, yuh) — the bare letter "Y" counts too, it is the star of the song */
export const isY = (w: string) => /^y/i.test(w.replace(/[^a-z'-]/gi, ''));
/** index of the line being sung at time t (−1 before the first line) */
export function lineAt(t: number): number { let c = -1; LINES.forEach((l, i) => { if (t >= l.t - .05) c = i; }); return c; }

export function YJump({ ctx }: { ctx?: GameCtx }) {
  const audio = useRef<HTMLAudioElement | null>(null), lyric = useLyricDelay();
  const [t, setT] = useState(0), [playing, setPlaying] = useState(false), [ok, setOk] = useState(true), [film, setFilm] = useState(false);
  const song = useSong('/yjump/song.mp3');
  const [words, setWords] = useState<W[] | null>(null);
  useEffect(() => { fetch('/yjump/song.json').then(r => r.ok ? r.json() : null).then(setWords).catch(() => setWords(null)); }, []);
  const LW = useMemo(() => lineWords(words), [words]);
  useEffect(() => { let raf = 0; const f = () => { if (audio.current) setT(Math.max(0, audio.current.currentTime - lyric.ref.current)); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []);
  useEffect(() => () => { audio.current?.pause(); }, []);
  useEffect(() => { PICS.forEach(p => { const i = new Image(); i.src = `/yjump/${p}.webp`; }); }, []);
  const cur = playing || t > 0 ? lineAt(t) : -1, show = Math.max(0, cur), L = LINES[show];
  const end = LINES[show + 1]?.t ?? (audio.current?.duration || L.t + 4), span = Math.max(.5, end - L.t);
  const lw = LW[show], lineToks = L.line.split(' ');
  /* a word lights when it is sung (song.json); without timings, words fill evenly over the line */
  const sungAt = (j: number) => lw && lw.line[j] >= 0 ? t >= lw.line[j] : j < Math.ceil(((t - L.t) / (span * .8)) * lineToks.length);
  const echoAt = lw && lw.echo[0] >= 0 ? lw.echo[0] : L.t + span * .55;
  const echoOn = cur >= 0 && L.echo && t >= echoAt;
  const act = cur >= 0 ? L.act : null, A = act ? ACTS[act] : null, frozen = act === 'freeze';
  const beat = (t * BPM / 60) % 1;
  const toggle = () => { const a = audio.current; if (!a || !song.url) return; if (a.paused) a.play().then(() => setPlaying(true)).catch(() => setOk(false)); else { a.pause(); setPlaying(false); } };
  const jumpTo = (i: number) => { const a = audio.current; if (!a || !song.url) return; a.currentTime = Math.max(0, LINES[i].t - .3); if (a.paused) a.play().then(() => setPlaying(true)).catch(() => setOk(false)); };
  return (
    <div className={'yj' + (frozen ? ' is-frozen' : '') + (act === 'jump' && playing ? ' is-jump' : '')}>
      {!song.url && <SongLoading pct={song.pct} failed={song.failed} retry={song.retry} icon="🦘" />}
      <audio ref={audio} src={song.url || undefined} preload="auto" onEnded={() => { setPlaying(false); setT(0); }} onError={() => setOk(false)} />
      <div className="yj-pic">
        {PICS.map(p => <img key={p} src={`/yjump/${p}.webp`} alt="" className={p === (cur < 0 ? 'bigy' : L.pic) ? 'is-on' : ''}
          style={p === L.pic && playing && !frozen ? { transform: `scale(${1.04 + (beat < .18 ? .025 : 0)}) rotate(${beat < .18 ? -.6 : 0}deg)` } : undefined}
          onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />)}
        <span className="yj-part">{cur < 0 ? '🦘 Y Jump Party!' : L.part}</span>
        {A && playing && <span className="yj-act" style={{ background: A.c }} key={show}>{A.icon} {A.label}<small>{A.ja}</small></span>}
        {echoOn && <span className="yj-echo" key={'e' + show}>📣 {L.echo}</span>}
        {frozen && <span className="yj-frost" />}
      </div>
      <div className="yj-lyrics">
        <div className="yj-line is-now">
          {cur < 0 ? <span className="yj-w is-sung">Press ▶ and stand up!</span> : lineToks.map((w, j) => (
            <span key={j} className={'yj-w' + (sungAt(j) ? ' is-sung' : '') + (isY(w) ? ' is-y' : '')}>{w}</span>
          ))}
        </div>
        {show + 1 < LINES.length && cur >= 0 && <div className="yj-line">{LINES[show + 1].line}</div>}
      </div>
      <div className="yj-controls">
        <button className={'yj-play' + (playing ? ' is-on' : '')} onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? '❚❚' : '▶'}</button>
        <button className="yj-jumpbtn" onClick={() => { audio.current?.pause(); setPlaying(false); setFilm(true); }} title="Watch the music video (made in code by Antigravity with cinecode)">📺 Video</button>
        <button className="yj-jumpbtn" onClick={() => jumpTo(LINES.findIndex(l => l.part === 'Break'))} title="Go to the FREEZE / JUMP break">🥶 Freeze game</button>
        <div className="yj-bar"><div style={{ width: `${audio.current && audio.current.duration ? (t / audio.current.duration) * 100 : 0}%` }} /></div>
        <KaraokeTools audio={audio} lyric={lyric} dark={false} />
      </div>
      {film && <div className="yj-film" onClick={e => { if (e.target === e.currentTarget) setFilm(false); }}>
        <video src="/yjump/video.mp4" poster="/yjump/video-poster.webp" controls autoPlay playsInline preload="metadata" />
        <button className="yj-close" onClick={() => setFilm(false)} aria-label="Close the video">✕</button>
      </div>}
      {!ok && song.url && <p style={{ textAlign: 'center', opacity: .7 }}>Tap ▶ to play the song.</p>}
      <style>{YJ_CSS}</style>
    </div>
  );
}
const YJ_CSS = `
.yj{position:relative;max-width:900px;margin:0 auto;border-radius:28px;padding:14px;background:linear-gradient(150deg,#ffb703,#fb8500 60%,#e63946);box-shadow:0 10px 30px rgba(0,0,0,.18)}
.yj.is-jump{animation:yjHop .49s ease-in-out infinite alternate}
.yj-pic{position:relative;aspect-ratio:16/9;border-radius:22px;overflow:hidden;background:#1d3557}
.yj-pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .35s,transform .12s}
.yj-pic img.is-on{opacity:1}
.yj.is-frozen .yj-pic img{filter:saturate(.35) brightness(1.15) hue-rotate(170deg)}
.yj-frost{position:absolute;inset:0;background:radial-gradient(transparent 45%,rgba(200,235,255,.75));box-shadow:inset 0 0 60px #fff;pointer-events:none}
.yj-part{position:absolute;top:10px;left:10px;background:#fff;color:#1d3557;font-weight:900;font-size:15px;padding:5px 14px;border-radius:999px}
.yj-act{position:absolute;top:10px;right:10px;color:#fff;font-weight:900;font-size:clamp(20px,3.4vw,34px);padding:6px 16px;border-radius:20px;display:flex;flex-direction:column;align-items:center;line-height:1.05;box-shadow:0 5px 0 rgba(0,0,0,.25);animation:yjPop .4s}
.yj-act small{font-size:.5em;opacity:.95}
.yj-echo{position:absolute;bottom:12px;right:14px;background:#fff;color:#e63946;font-weight:900;font-size:clamp(24px,4.4vw,44px);padding:4px 18px;border-radius:24px;border:4px solid #e63946;animation:yjPop .35s}
.yj-lyrics{text-align:center;margin:12px 0 10px;min-height:110px;display:flex;flex-direction:column;justify-content:center;gap:4px}
.yj-line{font-weight:800;color:#fff;opacity:.75;font-size:clamp(16px,2.4vw,22px);text-shadow:0 2px 0 rgba(0,0,0,.2)}
.yj-line.is-now{opacity:1;font-size:clamp(28px,5vw,48px);line-height:1.25}
.yj-w{display:inline-block;margin:0 .14em;color:rgba(255,255,255,.55);transition:color .12s,transform .12s}
.yj-w.is-sung{color:#fff;transform:translateY(-2px)}
.yj-w.is-y{color:#1d3557;background:rgba(255,255,255,.55);border-radius:12px;padding:0 .2em}
.yj-w.is-y.is-sung{background:#fff;color:#e63946;animation:yjPop .35s}
.yj-controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.yj-play{width:64px;height:64px;border-radius:50%;border:none;font-size:24px;color:#fff;background:#1d3557;box-shadow:0 6px 0 #0d1b2a;cursor:pointer;flex:none}
.yj-play.is-on{background:#2a9d8f;box-shadow:0 6px 0 #1e7268}
.yj-jumpbtn{border:none;border-radius:999px;padding:10px 14px;font:inherit;font-weight:900;font-size:16px;background:#fff;color:#3a86ff;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.18)}
.yj-film{position:fixed;inset:0;z-index:60;background:rgba(10,15,30,.88);display:flex;align-items:center;justify-content:center;padding:16px}
.yj-film video{width:min(100%,1280px);max-height:90vh;border-radius:18px;background:#000}
.yj-close{position:absolute;top:14px;right:14px;width:52px;height:52px;border-radius:50%;border:none;font-size:22px;font-weight:900;background:#fff;color:#1d3557;cursor:pointer}
.yj-bar{flex:1;min-width:120px;height:10px;border-radius:9px;background:rgba(255,255,255,.35);overflow:hidden}.yj-bar div{height:100%;background:#fff}
@keyframes yjPop{0%{transform:scale(.6)}70%{transform:scale(1.12)}100%{transform:scale(1)}}
@keyframes yjHop{from{transform:translateY(0)}to{transform:translateY(-6px)}}
@media (prefers-reduced-motion:reduce){.yj,.yj *{animation:none!important;transition:none!important}}`;
