// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* 🕵️ R or O? Sound Detective (Song Hub, every grade): a roots-reggae / dub duet that trains the EAR on the two letter
   names Japanese students mix up: R "arr" (mouth open wide) and O "oh" (lips round). Equal time for both letters.
   Song: Google Lyria 4 in AI Studio (18 Dec 2026, renbol2025), take 2 of 3 chosen by Renjith → public/rosong/song.mp3.
   Pictures: Google Flow, Nano Banana 3 images only (no video credits) → public/rosong/*.webp.
   The big R and O are drawn in code: R stretches WIDE when "arr" is sung, O squeezes ROUND on "oh", and in the dub
   break they leave echo copies. Word times: public/rosong/song.json (Demucs vocals + stable-ts align by Antigravity, 18 Dec;
   3 stacked chorus spots re-spread over the vocals-stem onsets).
   Teaching use: this is a TEACHING-round song. Do not play it before an audio-only baseline test. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { useSong, SongLoading, useLyricDelay, KaraokeTools } from '../lib/songload';

export type Show = 'R' | 'O' | 'RO' | null;
/* sung lines in order; echo = what the kids shout back (comes after the line); pic = public/rosong/<pic>.webp */
export const LINES: { part: string; line: string; echo?: string; pic: string; show: Show }[] = [
  { part: 'Intro', line: 'Listen... listen...', pic: 'detective', show: null },
  { part: 'Intro', line: 'R or O? R or O?', pic: 'detective', show: 'RO' },
  { part: 'Verse 1', line: 'Open wide and say arr, R, R, R!', echo: 'Arr!', pic: 'wide', show: 'R' },
  { part: 'Verse 1', line: 'Round your lips and say oh, O, O, O!', echo: 'Oh!', pic: 'round', show: 'O' },
  { part: 'Verse 1', line: 'Arr is wide, like a big yawn, yeah.', pic: 'wide', show: 'R' },
  { part: 'Verse 1', line: 'Oh is round, like a donut, yeah.', pic: 'round', show: 'O' },
  ...chorus('Chorus'),
  { part: 'Verse 2', line: 'Car, star, far, hear the R, R, R!', echo: 'Arr!', pic: 'car', show: 'R' },
  { part: 'Verse 2', line: 'Go, no, snow, hear the O, O, O!', echo: 'Oh!', pic: 'snow', show: 'O' },
  { part: 'Verse 2', line: 'アール is not R, オー is not O.', pic: 'listen', show: 'RO' },
  { part: 'Verse 2', line: 'Listen to the real one, here we go!', pic: 'listen', show: 'RO' },
  ...chorus('Chorus'),
  { part: 'Dub break', line: 'Arr... Oh... Arr... Oh...', pic: 'dub', show: 'RO' },
  { part: 'Dub break', line: 'Which one?', pic: 'dub', show: 'RO' },
  { part: 'Dub break', line: 'ARR!', pic: 'party', show: 'R' },
  ...chorus('Final chorus'),
  { part: 'Outro', line: 'R or O? Now you know... know.', pic: 'sunset', show: 'RO' },
];
function chorus(part: string) {
  return [
    { part, line: "R or O? Listen, don't guess!", echo: 'R or O?', pic: 'listen', show: 'RO' as Show },
    { part, line: 'Arr is wide, oh is round, yes!', pic: 'party', show: 'RO' as Show },
    { part, line: 'R! Arr! O! Oh! R! Arr! O! Oh!', pic: 'party', show: 'RO' as Show },
    { part, line: 'Sound detective, catch the sound!', pic: 'detective', show: 'RO' as Show },
  ];
}
export const PICS = [...new Set(LINES.map(l => l.pic))];
/** which letter a sung word is about: R ("arr", "R", car/star/far) or O ("oh", "O", go/no/snow) */
export function letterOf(w: string): 'R' | 'O' | null {
  const n = w.replace(/[^A-Za-zア-ンー]/g, '').toLowerCase();
  if (/^(r|arr|car|star|far|アール)$/.test(n)) return 'R';
  if (/^(o|oh|go|no|snow|donut|オー)$/.test(n)) return 'O';
  return null;
}
type W = { w: string; s: number };
/* katakana in the lyrics is aligned as romaji (アール → aaru, オー → oo) */
const KANA: Record<string, string> = { 'アール': 'aaru', 'オー': 'oo' };
const nm = (w: string) => { const k = w.replace(/[^ア-ンー]/g, ''); return KANA[k] || w.toLowerCase().replace(/[^a-z']/g, ''); };
/** each line's word pieces (line words, then echo words) with their sung start, read in order from song.json; −1 = not found */
export function lineWords(words: W[] | null): { line: number[]; echo: number[] }[] {
  let k = 0;
  return LINES.map(L => {
    const take = (text?: string) => (text ? text.split(' ') : []).map(tok => {
      let first = -1;
      for (const p of tok.split(/(?<=-)/)) {
        const want = nm(p); if (!want) continue;
        for (let j = k; words && j < Math.min(words.length, k + 4); j++) if (nm(words[j].w) === want) { if (first < 0) first = words[j].s; k = j + 1; break; }
      }
      return first;
    });
    return { line: take(L.line), echo: take(L.echo) };
  });
}
/** line start times: first found word of each line (− 0.1 s), filled forward so they never go backwards */
export function lineStarts(lw: { line: number[]; echo: number[] }[]): number[] {
  const out: number[] = []; let last = 0;
  lw.forEach(l => { const f = [...l.line, ...l.echo].find(x => x >= 0); const v = f != null ? Math.max(last, f - .1) : last + .01; out.push(v); last = v; });
  return out;
}

/* the clay letters: R stretches wide on "arr", O squeezes round on "oh"; in the dub break they leave echo copies */
function ClayLetter({ ch, hit, dub, dim }: { ch: 'R' | 'O'; hit: number; dub: boolean; dim: boolean }) {
  const k = Math.max(0, 1 - hit / .55); /* 1 right after the word, fades to 0 */
  const sx = ch === 'R' ? 1 + .45 * k : 1 - .12 * k, sy = ch === 'R' ? 1 - .18 * k : 1 + .1 * k;
  return (
    <span className={'rs-let rs-' + ch + (dim ? ' is-dim' : '') + (k > .05 ? ' is-hit' : '')} aria-hidden="true">
      {dub && [3, 2, 1].map(e => <i key={e} className="rs-echo" style={{ transform: `translateX(${(ch === 'R' ? -1 : 1) * e * 18}px) scale(${1 - e * .08})`, opacity: .14 * (4 - e) * (.4 + .6 * k) }}>{ch}</i>)}
      <b style={{ transform: `scale(${sx},${sy}) rotate(${(ch === 'R' ? -4 : 4) * k}deg)` }}>{ch}</b>
      <small>{ch === 'R' ? 'arr · open WIDE' : 'oh · lips ROUND'}</small>
    </span>
  );
}

export function RoSong({ ctx }: { ctx?: GameCtx }) {
  const audio = useRef<HTMLAudioElement | null>(null), lyric = useLyricDelay();
  const [t, setT] = useState(0), [playing, setPlaying] = useState(false), [ok, setOk] = useState(true);
  const song = useSong('/rosong/song.mp3');
  const [words, setWords] = useState<W[] | null>(null);
  useEffect(() => { fetch('/rosong/song.json').then(r => r.ok ? r.json() : null).then(setWords).catch(() => setWords(null)); }, []);
  const LW = useMemo(() => lineWords(words), [words]);
  const ST = useMemo(() => words ? lineStarts(LW) : LINES.map((_, i) => 4 + i * 4.4), [LW, words]);
  useEffect(() => { let raf = 0; const f = () => { if (audio.current) setT(Math.max(0, audio.current.currentTime - lyric.ref.current)); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []);
  useEffect(() => () => { audio.current?.pause(); }, []);
  useEffect(() => { PICS.forEach(p => { const i = new Image(); i.src = `/rosong/${p}.webp`; }); }, []);
  let cur = -1; ST.forEach((s, i) => { if (t >= s - .05) cur = i; });
  if (!playing && t === 0) cur = -1;
  const show = Math.max(0, cur), L = LINES[show], lw = LW[show];
  const end = ST[show + 1] ?? (audio.current?.duration || ST[show] + 4), span = Math.max(.5, end - ST[show]);
  const toks = L.line.split(' ');
  const sungAt = (j: number) => cur >= 0 && (lw && lw.line[j] >= 0 ? t >= lw.line[j] : j < Math.ceil(((t - ST[show]) / (span * .8)) * toks.length));
  const echoAt = lw && lw.echo[0] >= 0 ? lw.echo[0] : ST[show] + span * .55;
  const echoOn = cur >= 0 && L.echo && t >= echoAt;
  /* the last R or O word sung so far → that letter pops; seconds since it was sung */
  let lastR = -99, lastO = -99;
  for (let i = 0; i <= cur; i++) {
    const ws = LINES[i].line.split(' '), ts = LW[i]?.line || [];
    ws.forEach((w, j) => { const at = ts[j] >= 0 ? ts[j] : -1, l = letterOf(w); if (at >= 0 && t >= at) { if (l === 'R') lastR = at; if (l === 'O') lastO = at; } });
    const es = (LINES[i].echo || '').split(' '), te = LW[i]?.echo || [];
    es.forEach((w, j) => { const at = te[j] ?? -1, l = letterOf(w); if (at >= 0 && t >= at) { if (l === 'R') lastR = at; if (l === 'O') lastO = at; } });
  }
  const dub = cur >= 0 && L.part === 'Dub break', ask = cur >= 0 && L.line === 'Which one?';
  const sh = cur < 0 ? 'RO' : L.show;
  const toggle = () => { const a = audio.current; if (!a || !song.url) return; if (a.paused) a.play().then(() => { setPlaying(true); setOk(true); }).catch(() => setOk(false)); else { a.pause(); setPlaying(false); } };
  const seekLine = (i: number) => { const a = audio.current; if (!a || !song.url) return; a.currentTime = Math.max(0, ST[i] - .3); if (a.paused) a.play().then(() => setPlaying(true)).catch(() => setOk(false)); };
  return (
    <div className={'rs' + (dub ? ' is-dub' : '')}>
      {!song.url && <SongLoading pct={song.pct} failed={song.failed} retry={song.retry} icon="🕵️" />}
      <audio ref={audio} src={song.url || undefined} preload="auto" onEnded={() => { setPlaying(false); setT(0); }} onError={() => setOk(false)} />
      <div className="rs-pic">
        {PICS.map(p => <img key={p} src={`/rosong/${p}.webp`} alt="" className={p === (cur < 0 ? 'detective' : L.pic) ? 'is-on' : ''}
          onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />)}
        <span className="rs-part">{cur < 0 ? '🕵️ R or O? Sound Detective' : L.part}</span>
        <div className="rs-letters">
          {(sh === 'R' || sh === 'RO') && <ClayLetter ch="R" hit={t - lastR} dub={dub} dim={sh === 'RO' && t - lastO < t - lastR} />}
          {ask ? <span className="rs-ask">❓</span> : null}
          {(sh === 'O' || sh === 'RO') && <ClayLetter ch="O" hit={t - lastO} dub={dub} dim={sh === 'RO' && t - lastR < t - lastO} />}
        </div>
        {echoOn && <span className="rs-echo-bubble" key={'e' + show}>📣 {L.echo}</span>}
      </div>
      <div className="rs-lyrics">
        <div className="rs-line is-now">
          {cur < 0 ? <span className="rs-w is-sung">Press ▶ and listen like a detective!</span> : toks.map((w, j) => {
            const l = letterOf(w);
            return <span key={j} className={'rs-w' + (sungAt(j) ? ' is-sung' : '') + (l ? ' is-' + l : '') + (/[ア-ン]/.test(w) ? ' is-kana' : '')}>{w}</span>;
          })}
        </div>
        {cur >= 0 && show + 1 < LINES.length && <div className="rs-line" onClick={() => seekLine(show + 1)}>{LINES[show + 1].line}</div>}
      </div>
      <div className="rs-controls">
        <button className={'rs-play' + (playing ? ' is-on' : '')} onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? '❚❚' : '▶'}</button>
        <button className="rs-btn" onClick={() => seekLine(LINES.findIndex(l => l.part === 'Dub break'))} title="Go to the dub break: which one?">🔊 Dub break</button>
        <div className="rs-bar"><div style={{ width: `${audio.current && audio.current.duration ? (t / audio.current.duration) * 100 : 0}%` }} /></div>
        <KaraokeTools audio={audio} lyric={lyric} dark={false} />
      </div>
      {!ok && song.url && <p style={{ textAlign: 'center', opacity: .7 }}>Tap ▶ to play the song.</p>}
      <style>{RS_CSS}</style>
    </div>
  );
}
const RS_CSS = `
.rs{position:relative;max-width:900px;margin:0 auto;border-radius:28px;padding:14px;background:linear-gradient(135deg,#2a9d4f,#f4c430 55%,#e63946);box-shadow:0 10px 30px rgba(0,0,0,.18)}
.rs.is-dub{background:linear-gradient(135deg,#0b1f3a,#14365e 60%,#1d3557)}
.rs-pic{position:relative;aspect-ratio:16/9;border-radius:22px;overflow:hidden;background:#0b1f3a}
.rs-pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .4s}
.rs-pic img.is-on{opacity:1}
.rs.is-dub .rs-pic img.is-on{filter:brightness(.8) saturate(1.1)}
.rs-part{position:absolute;top:10px;left:10px;background:#fff;color:#1d3557;font-weight:900;font-size:15px;padding:5px 14px;border-radius:999px;z-index:3}
.rs-letters{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:clamp(20px,8vw,90px);pointer-events:none;z-index:2}
.rs-let{position:relative;display:flex;flex-direction:column;align-items:center;transition:opacity .3s}
.rs-let.is-dim{opacity:.55}
.rs-let b,.rs-echo{font:900 clamp(100px,20vw,220px)/1 'Baloo 2','Arial Rounded MT Bold',system-ui,sans-serif;display:block;transition:transform .08s linear}
.rs-let b{position:relative;color:var(--c);-webkit-text-stroke:4px rgba(255,255,255,.35);background:none;text-shadow:0 3px 0 var(--d),0 6px 0 var(--d),0 9px 0 var(--d),0 12px 0 var(--d),0 15px 0 var(--d),0 22px 18px rgba(0,0,0,.4)}
.rs-let.is-hit b{filter:drop-shadow(0 0 18px rgba(255,255,255,.8))}
.rs-echo{position:absolute;top:0;left:0;right:0;text-align:center;color:var(--c);font-style:normal}
.rs-let small{margin-top:4px;background:#fff;color:var(--d);font-weight:900;font-size:clamp(13px,1.8vw,18px);padding:3px 12px;border-radius:999px;box-shadow:0 3px 0 rgba(0,0,0,.2)}
.rs-R{--c:#ff4d5e;--d:#a31d2c}.rs-O{--c:#3aa0ff;--d:#1659a8}
.rs-ask{font-size:clamp(48px,9vw,96px);animation:rsBob .8s ease-in-out infinite alternate}
.rs-echo-bubble{position:absolute;bottom:12px;right:14px;z-index:3;background:#fff;color:#2a9d4f;font-weight:900;font-size:clamp(22px,4vw,40px);padding:4px 18px;border-radius:24px;border:4px solid #2a9d4f;animation:rsPop .35s}
.rs-lyrics{text-align:center;margin:12px 0 10px;min-height:110px;display:flex;flex-direction:column;justify-content:center;gap:4px}
.rs-line{font-weight:800;color:#fff;opacity:.8;font-size:clamp(16px,2.4vw,22px);text-shadow:0 2px 0 rgba(0,0,0,.25);cursor:pointer}
.rs-line.is-now{opacity:1;font-size:clamp(26px,4.6vw,46px);line-height:1.25;cursor:default}
.rs-w{display:inline-block;margin:0 .14em;color:rgba(255,255,255,.55);transition:color .12s,transform .12s}
.rs-w.is-sung{color:#fff;transform:translateY(-2px)}
.rs-w.is-R,.rs-w.is-O{border-radius:12px;padding:0 .2em;background:rgba(255,255,255,.5)}
.rs-w.is-R{color:#a31d2c}.rs-w.is-O{color:#1659a8}
.rs-w.is-R.is-sung,.rs-w.is-O.is-sung{background:#fff;animation:rsPop .35s}
.rs-w.is-kana{text-decoration:line-through 4px rgba(230,57,70,.9);opacity:.85}
.rs-controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.rs-play{width:64px;height:64px;border-radius:50%;border:none;font-size:24px;color:#fff;background:#1d3557;box-shadow:0 6px 0 #0d1b2a;cursor:pointer;flex:none}
.rs-play.is-on{background:#2a9d4f;box-shadow:0 6px 0 #1d6e37}
.rs-btn{border:none;border-radius:999px;padding:10px 14px;font:inherit;font-weight:900;font-size:16px;background:#fff;color:#1d3557;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.18)}
.rs-bar{flex:1;min-width:120px;height:10px;border-radius:9px;background:rgba(255,255,255,.35);overflow:hidden}.rs-bar div{height:100%;background:#fff}
@keyframes rsPop{0%{transform:scale(.6)}70%{transform:scale(1.12)}100%{transform:scale(1)}}
@keyframes rsBob{from{transform:translateY(0)}to{transform:translateY(-10px)}}
@media (prefers-reduced-motion:reduce){.rs,.rs *{animation:none!important;transition:none!important}}`;
