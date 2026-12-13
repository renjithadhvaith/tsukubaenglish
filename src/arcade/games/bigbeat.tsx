// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* 🥁 Big Beat, Small Beat (Sounds tab, every grade): English is STRESS-TIMED — big (content) words are loud and land on the beat,
   small (helper) words are quick and soft. Katakana English gives every syllable the same beat (ta-ta-ta-ta).
   From Renjith's English folder: "Phonological Awareness/Phonics 1" (stress-timed beat), "Sound Engineering" (syllables & stress).
   1) Hip-hop karaoke (ACE-Step 1.5, scripts/colab/songs/bigbeat.json → public/bigbeat/song.mp3 + json): CAPITALS are drawn BIG (🦶 stomp),
      lowercase small (shh), and a beat meter shows the line's rhythm ● · ● · · ●.
   2) Beat Machine: a steady kick drum; each beat lights one chunk ("the CATS | eat the FISH") so kids feel the same three stomps.
   3) Games: "Find the BIG words" (tap the stressed words) and "Where's the BIG beat?" (PIZza or pizZA? — word stress). */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { CSS } from './dubphonics';
import { useSong, SongLoading, loadSong, useLyricDelay, KaraokeTools } from '../lib/songload';

const BIG_C = '#e63946', SMALL_C = '#8d99ae';
type Sec = { part: string; lines: string[] };
/* v2 (Renjith: simpler echo lyrics, no "Japan", singer got lowercase lyrics so it doesn't spell B-I-G):
   scripts/colab/songs/bigbeat2.json, take 1 (seed 7) chosen by Renjith. CAPITALS = the big beat (screen only).
   Lines are what take 1 actually sings; line starts are pinned (AT). */
const L = (part: string, lines: string[]): Sec => ({ part, lines });
export const LYRICS: Sec[] = [
  L('Intro', ['BIG beat, SMALL beat...', 'CLAP, CLAP, CLAP, CLAP, BOOM!', 'BIG beat, SMALL beat...', 'CLAP, CLAP, STOMP!', "Let's GO!"]),
  L('I like, I want 🔁', ['I LIKE DOGS!', 'I LIKE DOGS!', 'I LIKE CATS!', 'I LIKE CATS!', 'I WANT PIZza!', 'I WANT PIZza!', 'I WANT CAKE!', 'I WANT CAKE!']),
  L('Chorus', ['BIG WORDS, STOMP!', 'STOMP, STOMP, STOMP!', 'SMALL WORDS, QUICK!', 'QUICK, QUICK!', 'BIG WORDS... STOMP on the WORDS!', 'QUICK, QUICK, QUICK!', 'on SMALL WORDS, QUICK, QUICK, QUICK!', 'STOMP the WORDS! QUICK, QUICK, QUICK!', 'STOMP on the BIG WORDS!', "THAT'S the TRICK!"]),
  L('Hello 🔁', ['GOOD MORning!', 'GOOD MORning!', 'HOW are YOU?', 'HOW are YOU?', "I'm FINE, THANK you!", "I'm FINE, THANK you!", 'SEE you!', 'SEE you!', 'SEE you!']),
  L('Same three stomps', ['STOMP, STOMP, STOMP!', 'DOGS RUN FAST!', 'STOMP, STOMP, STOMP!', 'the DOGS RUN FAST!', 'the DOGS can RUN FAST!', 'STOMP, STOMP, STOMP, STOMP!', 'STOMP, STOMP, STOMP!']),
  L('Chorus', ['BIG WORDS, STOMP, STOMP, STOMP!', 'SMALL WORDS, QUICK, QUICK, QUICK!', 'STOMP on the BIG WORDS!', "THAT'S the TRICK!"]),
  L('Outro', ['BIG beat, SMALL beat...', 'STOMP, STOMP, BOOM!']),
];
const AT_1 = [0, 2.58, 5.04, 7.82, 9.9, 12.04, 13.7, 14.94, 16.24, 17.54, 18.86, 20.1, 21.44,
  22.88, 24.62, 25.68, 27.14, 28.08, 31.52, 33.04, 35.9, 37.98, 40.56,
  43.46, 44.42, 46.32, 47.2, 48.2, 49.42, 51.52, 53.76, 55.16,
  59.36, 61.1, 64.24, 66.76, 69.4, 72.08, 74.96, 77.26, 79.84, 82.06, 84.2, 87.4, 90.78];
export const SONGS: { id: string; name: string; src: string; words: string; sung: Sec[]; at?: number[] }[] = [
  { id: 'v2-1', name: 'Song', src: '/bigbeat/song.mp3', words: '/bigbeat/song.json', sung: LYRICS, at: AT_1 },
];
const linesOf = (sung: Sec[]) => sung.flatMap(sec => sec.lines.map(l => ({ l, part: sec.part })));

/** is this lyric token (or the stressed part of it) BIG? Two or more capitals in a row = the big beat */
export const isBig = (w: string) => /[A-Z]{2,}/.test(w.replace(/^I'm$/, '')) || /^[A-Z]{1}[^a-z]*$/.test(w.replace(/[^A-Za-z]/g, '')) && w.replace(/[^A-Za-z]/g, '').length > 1;
/** split a word into stressed (CAPITAL) and unstressed (lower) pieces: "jaPAN!" → [ja][PAN!] */
export function stressParts(w: string): { t: string; big: boolean }[] {
  const out: { t: string; big: boolean }[] = [];
  for (const m of w.matchAll(/([A-Z]{2,}[^a-z]*|[A-Z](?=[A-Z])|[^A-Z]+|[A-Z][^A-Za-z]*)/g)) {
    const t = m[0], big = /[A-Z]{2,}/.test(t) || (/^[A-Z]/.test(t) && t.replace(/[^A-Za-z]/g, '').length > 1 && !/[a-z]/.test(t));
    if (out.length && out[out.length - 1].big === big) out[out.length - 1].t += t; else out.push({ t, big });
  }
  return out;
}
export function beatsOf(line: string): boolean[] { return line.split(' ').filter(Boolean).map(w => stressParts(w).some(p => p.big)); }

const ALIAS: Record<string, string> = { stump: 'stomp', runs: 'run', dog: 'dogs', beep: 'big', yeah: 'yo', inglisia: 'english', beats: 'beat', yes: 'yes' };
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
export function actionOf(line: string): string | null {
  const l = line.toLowerCase();
  if (/^stop/.test(l)) return '🧊 FREEZE!';
  if (/^dogs run fast/.test(l)) return '🐕 STOMP · STOMP · STOMP';
  if (/the dogs/.test(l)) return '🐕 Still THREE stomps!';
  if (/^i like|^i want/.test(l)) return '🔁 Say it back!';
  if (/good morning|how are you|fine, thank|see you/.test(l)) return '👋 Say it back!';
  if (/^clap/.test(l)) return '👏 Clap, clap!';
  if (/quick/.test(l) && !/stomp/.test(l)) return '🤫 Quick and small!';
  if (/ta-ta-ta/.test(l)) return '🤖 No robot beat!';
  if (/whisper|small beat|shh/.test(l)) return '🦶 STOMP big · 🤫 shh small';
  if (/^what do you want|^where are|^can you/.test(l)) return '👂 Listen…';
  if (/^i want pizza|^i'm from|^yes, i can/.test(l)) return '📣 Your turn!';
  if (/boom/.test(l)) return '💥 BOOM!';
  return '🦶 Stomp the BIG words!';
}

/* a word drawn with its stressed part BIG and the rest small */
export function StressWord({ w, on = false }: { w: string; on?: boolean }) {
  return <span className={'bb-word' + (on ? ' is-on' : '')}>{stressParts(w).map((p, i) => <span key={i} className={p.big ? 'bb-big' : 'bb-small'}>{p.t}</span>)}</span>;
}
/* ● · ● · · ● — the rhythm of a line */
export function BeatMeter({ line, upto = -1 }: { line: string; upto?: number }) {
  const bs = beatsOf(line);
  return <div className="bb-meter">{bs.map((b, i) => <i key={i} className={(b ? 'is-big' : 'is-small') + (i <= upto ? ' is-hit' : '')}>{b ? '🦶' : ''}</i>)}</div>;
}
function useTicker(on = true) {
  const [t, setT] = useState(0);
  useEffect(() => { if (!on) return; let raf = 0; const s = performance.now(); const f = (n: number) => { setT((n - s) / 1000); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [on]);
  return t;
}

/* the short "what are BIG and small words?" card (song tab before ▶, and the Beat Machine) */
export function BigSmallBrief({ compact = false }: { compact?: boolean }) {
  return (
    <div className={'bb-brief' + (compact ? ' is-compact' : '')}>
      <div><b className="bb-big" style={{ color: BIG_C }}>🦶 BIG words</b> carry the meaning — <b>STOMP!</b>
        <small>things (dogs, pizza) · actions (eat, run) · describing (big, fast) · question words (what, where) · no / not</small></div>
      <div><b className="bb-small" style={{ color: SMALL_C, fontSize: '1em' }}>🤫 small words</b> are helpers — say them <b>quick and soft</b>
        <small>the · a · to · at · can · is · and · I · you…</small></div>
      <div className="bb-tip">💡 Say only the BIG words — “WANT… GO… PARK” — and people still understand you!</div>
      <div className="dp-ja">大きい単語＝意味を運ぶ言葉（強く）　小さい単語＝つなぎの言葉（速く・弱く）</div>
    </div>
  );
}

/* ---------- 1) Karaoke ---------- */
function Karaoke({ onNext }: { onNext: () => void }) {
  const audio = useRef<HTMLAudioElement | null>(null), lyric = useLyricDelay();
  const [si, setSi] = useState(() => { try { return Math.min(SONGS.length - 1, +(localStorage.getItem('bigbeat-song') || 0) || 0); } catch { return 0; } });
  const song = SONGS[si] || SONGS[0], ALL_LINES = useMemo(() => linesOf(song.sung), [si]);
  const [words, setWords] = useState<any[] | null>(null), [ok, setOk] = useState(true), [playing, setPlaying] = useState(false), [t, setT] = useState(0);
  const sl = useSong(song.src);
  useEffect(() => { if (sl.url) SONGS.forEach(x => loadSong(x.src)); }, [sl.url]);
  useEffect(() => { setWords(null); fetch(song.words).then(r => r.ok ? r.json() : null).then(setWords).catch(() => setWords(null)); }, [si]);
  const pickSong = (i: number) => { audio.current?.pause(); setPlaying(false); setT(0); setSi(i); try { localStorage.setItem('bigbeat-song', String(i)); } catch { /* private mode */ } };
  useEffect(() => { let raf = 0; const f = () => { if (audio.current) setT(Math.max(0, audio.current.currentTime - lyric.ref.current)); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []);
  useEffect(() => () => { audio.current?.pause(); }, []);
  const { toks, lineStart } = useMemo(() => buildToks(words, song.sung, song.at), [words, si]);
  let cur = -1; lineStart.forEach((s, i) => { if (s != null && t >= s - .05) cur = i; });
  if (!playing && t === 0) cur = -1;
  const show = Math.max(0, cur), sec = ALL_LINES[show];
  const lt = toks.filter(x => x.line === show), hit = playing ? lt.filter(x => x.s <= t).length - 1 : -1;
  const lastBig = playing && hit >= 0 && stressParts(lt[hit].w).some(p => p.big) && t - lt[hit].s < .35;
  const act = playing && cur >= 0 ? actionOf(sec.l) : null, freeze = act === '🧊 FREEZE!';
  const dur = audio.current && isFinite(audio.current.duration) ? audio.current.duration : 0;
  const seek = (x: number) => { const a = audio.current; if (!a) return; a.currentTime = Math.max(0, Math.min(dur || 0, x)); setT(a.currentTime); };
  const fmt = (x: number) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
  const toggle = () => { const a = audio.current; if (!a || !sl.url) return; if (a.paused) a.play().then(() => { setPlaying(true); setOk(true); }).catch(() => setOk(false)); else { a.pause(); setPlaying(false); } };
  const Line = ({ i, big }: { i: number; big: boolean }) => (
    <div className={'dp-line bb-line' + (big ? ' is-now' : '')} onClick={() => lineStart[i] != null && seek(lineStart[i] - .1)} title="Tap to sing this line">
      {toks.filter(x => x.line === i).map((x, j) => <span key={j} className={'dp-w' + (big && playing && x.s >= 0 && t >= x.s ? ' is-sung' : '')}><StressWord w={x.w} on={big && playing && x.s >= 0 && t >= x.s} /></span>)}
    </div>
  );
  return (
    <div className={'dp-stage bb-stage' + (lastBig ? ' is-stomp' : '')}>
      {!sl.url && <SongLoading pct={sl.pct} failed={sl.failed} retry={sl.retry} icon="🥁" />}
      <audio ref={audio} src={sl.url || undefined} key={song.src} preload="auto" onLoadedMetadata={() => { setT(0); setOk(true); }} onEnded={() => { setPlaying(false); setT(0); }} onError={() => setOk(false)} />
      <div className="dp-top">
        <span className="dp-part">{cur < 0 ? '🥁 Big Beat, Small Beat' : sec.part}</span>
        {SONGS.length > 1 && <div className="rd-songs">{SONGS.map((x, i) => <button key={x.id} className={'rd-song' + (i === si ? ' is-on' : '')} onClick={() => pickSong(i)}>🎵 {x.name}</button>)}</div>}
        <div className="dp-legend"><span style={{ background: BIG_C }}>🦶 BIG = stomp</span><span style={{ background: SMALL_C }}>🤫 small = quick</span></div>
      </div>
      <div className="dp-body">
        <div className="dp-mouth is-on">
          <div className="bb-card">
            <div className={'bb-foot' + (lastBig ? ' is-down' : '')}>{lastBig ? '💥' : '🦶'}</div>
            <b>{lastBig ? 'STOMP!' : playing ? 'shh…' : 'Stomp the BIG words!'}</b>
            {cur >= 0 && <BeatMeter line={sec.l} upto={hit} />}
          </div>
        </div>
        <div className="dp-lyrics">
          {cur < 0 && !playing ? <BigSmallBrief /> : <>
          {act && !freeze && <div className="rd-act" key={act}>{act}</div>}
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
        <button className="dp-next" onClick={() => { audio.current?.pause(); setPlaying(false); onNext(); }}>🥁 Beat Machine →</button>
      </div>
      {!ok && sl.url && <p style={{ textAlign: 'center', color: '#fff', opacity: .8 }}>Tap ▶ to play the song.</p>}
      {freeze && <div className="dp-freeze">🧊 FREEZE!</div>}
    </div>
  );
}

/* ---------- 2) Beat Machine: one chunk per kick drum ---------- */
export const CHUNKS: { name: string; rows: string[][] }[] = [
  { name: '🐱 Same three stomps', rows: [['CATS', 'EAT', 'FISH'], ['the CATS', 'EAT the', 'FISH'], ['the CATS will', 'EAT the', 'FISH'], ['the CATS have been', 'EATing the', 'FISH']] },
  { name: '🏞️ I want to go', rows: [['I WANT', 'to GO', 'to the PARK'], ['I WANT', 'to GO', 'to the ZOO'], ['I WANT', 'to EAT', 'some PIZza']] },
  { name: '❓ Questions', rows: [['WHAT do you', 'WANT'], ['WHERE are you', 'FROM'], ['WHAT do you', 'LIKE'], ['CAN you', 'SWIM']] },
  { name: '📅 My day', rows: [['I GET', 'UP at', 'SIX'], ['I EAT', 'BREAKfast at', 'SEVen'], ['I GO to', 'SCHOOL at', 'EIGHT']] },
];
function Machine({ onNext }: { onNext: () => void }) {
  const [set, setSet] = useState(0), [row, setRow] = useState(0), [beat, setBeat] = useState(-1), [bpm, setBpm] = useState(76);
  const timer = useRef<any>(null);
  const rows = CHUNKS[set].rows, cells = rows[row];
  const stop = () => { clearInterval(timer.current); timer.current = null; setBeat(-1); };
  useEffect(() => stop, []);
  const go = () => {
    stop(); let b = -1; const total = cells.length + 1;
    timer.current = setInterval(() => { b++; if (b >= total) { stop(); return; } setBeat(b); sfx.kick?.(); }, 60000 / bpm);
  };
  return (
    <div className="dp-lab">
      <BigSmallBrief compact />
      <p className="sq-rule">🥁 The BIG words land on the drum. The small words squeeze in between. Katakana gives every sound the same beat: <b>ta-ta-ta-ta</b> 🤖</p>
      <div className="dp-tabs">{CHUNKS.map((c, i) => <button key={c.name} className={'dp-tab' + (i === set ? ' is-on' : '')} style={{ ['--c' as any]: BIG_C }} onClick={() => { stop(); setSet(i); setRow(0); }}>{c.name}</button>)}</div>
      <div className="bb-machine">
        {rows.map((r, ri) => (
          <button key={ri} className={'bb-row' + (ri === row ? ' is-on' : '')} onClick={() => { stop(); setRow(ri); }}>
            {r.map((c, ci) => <span key={ci} className={'bb-cell' + (ri === row && beat === ci ? ' is-beat' : '')}>{c.split(' ').map((w, k) => <StressWord key={k} w={w + ' '} />)}<i>🥁</i></span>)}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', marginTop: 12 }}>
        <button className="dp-go" onClick={go}><span>🥁</span> Play the beat — say it!</button>
        <button className="dp-pill" onClick={() => say(cells.join(' ').toLowerCase())}>🔊 Hear it</button>
        <label className="bb-speed">🐢 <input type="range" min={56} max={104} value={bpm} onChange={e => setBpm(+e.target.value)} /> 🐇</label>
      </div>
      <p className="dp-ja" style={{ textAlign: 'center' }}>太鼓の音に「大きい単語」を合わせよう。小さい単語は速く・弱く！</p>
      <div style={{ textAlign: 'center', marginTop: 16 }}><button className="dp-go" onClick={onNext}><span>🎮</span> Play: Find the BIG words <span>→</span></button></div>
    </div>
  );
}

/* ---------- 3) Games ---------- */
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - .5);
/* sentences from the ES units (Let's Try / New Horizon); CAPITALS are the big words */
export const SENTS = ['I LIKE BLUE.', 'I WANT a PIZza.', "I'm from JAPAN.", 'WHAT do you WANT?', 'I CAN SWIM.', 'I GO to SCHOOL.', 'WHERE is the PARK?', 'My HERo is my MOM.',
  'I GET UP at SIX.', 'I WENT to the ZOO.', 'It was FUN.', 'WHAT TIME is it?', 'I HAVE a PEN.', 'TURN LEFT.', 'I WANT to be a DOCtor.', 'I PLAY SOCcer on SUNdays.'];
export const bigSet = (s: string) => s.split(' ').map(w => stressParts(w).some(p => p.big));
function FindBig({ ctx }: { ctx: GameCtx }) {
  const N = 8;
  const [items, setItems] = useState(() => shuffle(SENTS).slice(0, N)), [i, setI] = useState(0), [score, setScore] = useState(0), [sel, setSel] = useState<boolean[]>([]), [done, setDone] = useState(false);
  const s = items[i];
  useEffect(() => { if (s) { setSel(s.split(' ').map(() => false)); setDone(false); setTimeout(() => say(s.toLowerCase()), 300); } }, [i, items]);
  if (!s) return <Done score={score} n={N} title="Find the BIG words" ctx={ctx} again={() => { setItems(shuffle(SENTS).slice(0, N)); setI(0); setScore(0); }} />;
  const ws = s.split(' '), ans = bigSet(s), right = done && ans.every((b, k) => b === sel[k]);
  const check = () => { const ok = ans.every((b, k) => b === sel[k]); setDone(true); ctx.record(s, ok); if (ok) { setScore(x => x + 1); sfx.good(); } else sfx.bad(); };
  return (
    <div className="dp-game">
      <div className="dp-count">{i + 1} / {N} · ⭐ {score}</div>
      <p className="ss-sub">Tap the <b style={{ color: BIG_C }}>BIG</b> words — the ones you STOMP on! 🦶</p>
      <div className="bb-tapline">{ws.map((w, k) => (
        <button key={k} className={'bb-tap' + (sel[k] ? ' is-sel' : '') + (done && ans[k] ? ' is-ans' : '') + (done && sel[k] && !ans[k] ? ' is-bad' : '')} onClick={() => !done && setSel(x => x.map((v, j) => (j === k ? !v : v)))}>
          {done ? <StressWord w={w} /> : w.toLowerCase()}
        </button>
      ))}</div>
      <button className="dp-listen" onClick={() => say(s.toLowerCase())}>🔊 Listen again</button>
      {done && <><BeatMeter line={s} upto={99} /><div className="dp-reveal" style={{ color: right ? '#2b9348' : BIG_C }}>{right ? '🦶 Perfect stomps!' : 'Big words: ' + ws.filter((_, k) => ans[k]).join(' · ')}</div></>}
      {!done ? <button className="dp-go" onClick={check} disabled={!sel.some(Boolean)}><span>🦶</span> Check</button>
        : <button className="dp-go" onClick={() => setI(n => n + 1)}><span>➡️</span> Next</button>}
    </div>
  );
}
/* word stress: which part is the BIG beat? (katakana gives every part the same beat) */
export const STRESS: { parts: string[]; big: number; kana: string; e: string }[] = [
  { parts: ['piz', 'za'], big: 0, kana: 'ピザ', e: '🍕' }, { parts: ['ja', 'pan'], big: 1, kana: 'ジャパン', e: '🗾' },
  { parts: ['ba', 'na', 'na'], big: 1, kana: 'バナナ', e: '🍌' }, { parts: ['to', 'ma', 'to'], big: 1, kana: 'トマト', e: '🍅' },
  { parts: ['soc', 'cer'], big: 0, kana: 'サッカー', e: '⚽' }, { parts: ['gui', 'tar'], big: 1, kana: 'ギター', e: '🎸' },
  { parts: ['ho', 'tel'], big: 1, kana: 'ホテル', e: '🏨' }, { parts: ['el', 'e', 'phant'], big: 0, kana: 'エレファント', e: '🐘' },
  { parts: ['kan', 'ga', 'roo'], big: 2, kana: 'カンガルー', e: '🦘' }, { parts: ['com', 'pu', 'ter'], big: 1, kana: 'コンピューター', e: '💻' },
  { parts: ['choc', 'late'], big: 0, kana: 'チョコレート', e: '🍫' }, { parts: ['po', 'ta', 'to'], big: 1, kana: 'ポテト', e: '🥔' },
  { parts: ['Au', 'gust'], big: 0, kana: '8月', e: '📅' }, { parts: ['bal', 'loon'], big: 1, kana: 'バルーン', e: '🎈' },
];
const word = (x: typeof STRESS[0]) => x.parts.join('');
function WhereBeat({ ctx }: { ctx: GameCtx }) {
  const N = 10;
  const [items, setItems] = useState(() => shuffle(STRESS).slice(0, N)), [i, setI] = useState(0), [score, setScore] = useState(0), [pick, setPick] = useState<number | null>(null);
  const it = items[i];
  useEffect(() => { if (it) setTimeout(() => say(word(it).toLowerCase()), 300); }, [i, items]);
  if (!it) return <Done score={score} n={N} title="Where's the BIG beat?" ctx={ctx} again={() => { setItems(shuffle(STRESS).slice(0, N)); setI(0); setScore(0); }} />;
  const choose = (k: number) => {
    if (pick != null) return; setPick(k); const ok = k === it.big; ctx.record(word(it), ok);
    if (ok) { setScore(x => x + 1); sfx.good(); } else sfx.bad();
    setTimeout(() => { setPick(null); setI(n => n + 1); }, ok ? 1300 : 2500);
  };
  return (
    <div className="dp-game">
      <div className="dp-count">{i + 1} / {N} · ⭐ {score}</div>
      <div style={{ fontSize: 80 }}>{it.e}</div>
      <p className="ss-sub">Katakana: {it.kana} — every beat the same 🤖. In English, which part is BIG? 🦶</p>
      <button className="dp-listen" onClick={() => say(word(it).toLowerCase())}>🔊 Listen again</button>
      <div className="sq-opts">{it.parts.map((_, k) => {
        const label = it.parts.map((p, j) => (j === k ? p.toUpperCase() : p.toLowerCase())).join('');
        return <button key={k} className={'sq-opt bb-opt' + (pick != null && k === it.big ? ' is-right' : '') + (pick === k && k !== it.big ? ' is-wrong' : '')} style={{ ['--c' as any]: BIG_C }} onClick={() => choose(k)}><StressWord w={label} /></button>;
      })}</div>
    </div>
  );
}
function Done({ score, n, title, again, ctx }: any) {
  useEffect(() => { if (score >= n - 1) sfx.win(); }, []);
  return (
    <div className="dp-done">
      <div style={{ fontSize: 60 }}>{score >= n - 1 ? '🥁🏆' : '🥁'}</div>
      <h2>{score} / {n}</h2><p>{score >= n - 1 ? 'Beat master! You feel the English rhythm!' : 'Nice try! Play again and beat your score!'}</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <button className="dp-pill" onClick={again}>🔁 Again</button>
        <button className="dp-pill" onClick={() => ctx.finish(score, n, { title })}>✅ Finish</button>
      </div>
    </div>
  );
}
function Games({ ctx }: { ctx: GameCtx }) {
  const [mode, setMode] = useState<'find' | 'where'>('find'), [run, setRun] = useState(0);
  return (
    <div>
      <div className="dp-tabs">
        <button className={'dp-tab' + (mode === 'find' ? ' is-on' : '')} style={{ ['--c' as any]: BIG_C }} onClick={() => { setMode('find'); setRun(r => r + 1); }}>🦶 Find the BIG words</button>
        <button className={'dp-tab' + (mode === 'where' ? ' is-on' : '')} style={{ ['--c' as any]: '#457b9d' }} onClick={() => { setMode('where'); setRun(r => r + 1); }}>🍕 Where's the BIG beat?</button>
      </div>
      {mode === 'find' ? <FindBig key={'f' + run} ctx={ctx} /> : <WhereBeat key={'w' + run} ctx={ctx} />}
    </div>
  );
}

export function BigBeat({ ctx }: { ctx: GameCtx }) {
  const [stage, setStage] = useState<'song' | 'lab' | 'game'>('song'), [big, setBig] = useState(false), root = useRef<HTMLDivElement | null>(null);
  useEffect(() => { const f = () => { if (!document.fullscreenElement) setBig(false); }; document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  const toggleBig = () => { const el = root.current; if (!big) { setBig(true); el?.requestFullscreen?.().catch(() => {}); } else { setBig(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } };
  const tab = (s: typeof stage, l: string) => <button className={'dp-stab' + (stage === s ? ' is-on' : '')} onClick={() => { stopSpeech(); setStage(s); }}>{l}</button>;
  return (
    <div ref={root} className={'dp' + (big ? ' is-big' : '')} style={{ padding: 8 }}>
      <div className="dp-stabs">{tab('song', '🎵 1 Hip-hop Song')}{tab('lab', '🥁 2 Beat Machine')}{tab('game', '🎮 3 Games')}
        <button className="dp-stab dp-bigbtn" onClick={toggleBig}>{big ? '✕ Normal size' : '📺 Big screen'}</button></div>
      {stage === 'song' && <Karaoke onNext={() => setStage('lab')} />}
      {stage === 'lab' && <Machine onNext={() => setStage('game')} />}
      {stage === 'game' && <Games ctx={ctx} />}
      <style>{CSS + BB_CSS}</style>
    </div>
  );
}
const BB_CSS = `
.bb-stage{background:linear-gradient(160deg,#1d1b3a,#3a1c4a)}
.bb-stage.is-stomp{animation:bbShake .18s}
.rd-act{align-self:center;font-size:clamp(20px,3.4vw,34px);font-weight:900;color:#1d3557;background:#fff3c4;padding:6px 20px;border-radius:999px;box-shadow:0 4px 0 rgba(0,0,0,.15);animation:dpPop .3s}
.dp.is-big .rd-act{font-size:clamp(30px,4.6vw,64px)}
.rd-songs{display:flex;gap:6px}.rd-song{border:none;border-radius:999px;padding:6px 14px;font:inherit;font-weight:800;font-size:14px;background:rgba(255,255,255,.25);color:#fff;cursor:pointer}.rd-song.is-on{background:#fff;color:#1d3557}
.bb-word{display:inline-flex;align-items:baseline}
.bb-cell .bb-word{margin:0 .14em}
.bb-big{font-weight:900;font-size:1.18em;color:inherit}
.bb-small{font-weight:600;font-size:.72em;opacity:.75}
.dp-line.is-now .dp-w.is-sung .bb-big{color:#ffd166;text-shadow:0 3px 0 ${BIG_C}}
.bb-card{background:#fff;border-radius:26px;padding:18px 12px;text-align:center;color:#1d3557;min-height:240px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}
.bb-foot{font-size:74px;transition:transform .08s}.bb-foot.is-down{transform:translateY(10px) scale(1.15)}
.bb-card b{font-size:22px}
.bb-meter{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap}
.bb-meter i{display:inline-flex;align-items:center;justify-content:center;font-style:normal;border-radius:50%;background:#e5e5ef;transition:all .1s}
.bb-meter i.is-big{width:38px;height:38px;font-size:20px}.bb-meter i.is-small{width:14px;height:14px}
.bb-meter i.is-big.is-hit{background:${BIG_C};transform:scale(1.15)}.bb-meter i.is-small.is-hit{background:${SMALL_C}}
.bb-brief{background:#fff;color:#1d3557;border-radius:22px;padding:14px 18px;display:flex;flex-direction:column;gap:8px;text-align:left;font-size:clamp(16px,2.1vw,21px);max-width:760px;margin:0 auto 12px;box-shadow:0 4px 0 rgba(0,0,0,.12)}
.bb-brief small{display:block;font-size:.78em;opacity:.75;margin-top:2px}
.bb-brief .bb-big{font-size:1.1em}.bb-brief .bb-tip{background:#fff3c4;border-radius:12px;padding:6px 10px;font-weight:700}
.bb-brief.is-compact{font-size:clamp(15px,1.8vw,18px)}
.dp.is-big .bb-brief{font-size:clamp(20px,2.4vw,30px);max-width:1100px}
.sq-rule{text-align:center;font-size:18px;max-width:760px;margin:0 auto 12px}
.bb-machine{display:flex;flex-direction:column;gap:10px;max-width:820px;margin:12px auto 0}
.bb-row{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px;border:3px solid transparent;border-radius:20px;background:#fff;padding:8px;cursor:pointer;font:inherit;color:#1d3557}
.bb-row.is-on{border-color:${BIG_C}}
.bb-cell{position:relative;font-size:clamp(20px,3.2vw,32px);padding:10px 6px 22px;border-radius:14px;background:#f4f4fb;transition:all .08s}
.bb-cell i{position:absolute;bottom:2px;left:50%;transform:translateX(-50%);font-style:normal;font-size:14px;opacity:.5}
.bb-cell.is-beat{background:#ffd166;transform:scale(1.06);box-shadow:0 4px 0 ${BIG_C}}
.bb-speed{display:flex;align-items:center;gap:6px;font-size:22px}
.ss-sub{font-size:17px;opacity:.85}
.bb-tapline{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:12px 0}
.bb-tap{border:3px solid #cfd4e0;background:#fff;border-radius:16px;padding:12px 16px;font:inherit;font-size:clamp(22px,4vw,36px);font-weight:800;color:#1d3557;cursor:pointer}
.bb-tap.is-sel{border-color:${BIG_C};background:#ffe5e7}
.bb-tap.is-ans{border-color:#2b9348}.bb-tap.is-bad{border-color:${BIG_C};background:#fde2e4;animation:dpShake .4s}
.sq-opts{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;margin-top:12px}
.sq-opt{min-width:120px;padding:16px 22px;border-radius:22px;border:4px solid var(--c);background:#fff;color:#1d3557;font:inherit;font-size:clamp(28px,4.4vw,46px);cursor:pointer}
.sq-opt.is-right{background:#d8f5e3;border-color:#2b9348}.sq-opt.is-wrong{background:#fde2e4;border-color:#e63946;animation:dpShake .4s}
@keyframes bbShake{0%{transform:translateY(0)}50%{transform:translateY(4px)}100%{transform:translateY(0)}}`;
