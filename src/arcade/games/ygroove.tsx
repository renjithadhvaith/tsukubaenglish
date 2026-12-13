// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* 🎵 Y Groove (Sounds tab, every grade): the letter Y has three jobs.
   1) Groove: a bouncy song with the clay cast (title art made in Google Flow: public/ygroove/title.webp)
   2) Mouth Lab: lips, tongue and jaw shown one at a time, then together, then a fun mode
   3) Y Has Three Jobs: hear (later: only see) a word and give it to the right hat. 9/10 unlocks the party.
   Only GameCtx, say() and sfx; the beat is made with Web Audio, no new dependencies. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { useSong, SongLoading, useLyricDelay, KaraokeTools } from '../lib/songload';

type Job = 'j' | 'ai' | 'ee';
const JOBS: Record<Job, { hat: string; who: string; label: string; ipa: string; ja: string; color: string; eg: string }> = {
  j:  { hat: '🧢', who: '🐸 Gama', label: 'Y-y-yes!', ipa: '/j/', ja: '「イ」から すべって つぎの音へ', color: '#e8483b', eg: 'yes' },
  ai: { hat: '🤠', who: '🦊 Kitsune', label: 'Fly high!', ipa: '/aɪ/', ja: '「アイ」大きく あけて とじる', color: '#c77a1e', eg: 'my' },
  ee: { hat: '🥳', who: '🐰 Usagi', label: 'Happy ee!', ipa: '/i/', ja: 'さいごの Y は「イー」', color: '#d24f9b', eg: 'happy' },
};
export const WORDS: Record<Job, string[]> = {
  j: ['yes', 'yellow', 'yo-yo', 'year', 'young', 'you', 'yogurt', 'yard'],
  ai: ['my', 'fly', 'sky', 'cry', 'why', 'try', 'dry', 'shy'],
  ee: ['happy', 'baby', 'funny', 'sunny', 'candy', 'party', 'city', 'family'],
};

/* ---------- mouth keyframes: h = tongue height, f = tongue front, jaw = open, sp = lip spread, lc = lips closed ---------- */
type K = { t: number; h: number; f: number; jaw: number; sp: number; lc?: number };
export const MOUTH: Record<string, { word: string; note: string; keys: K[]; fun: string }> = {
  yes:   { word: 'yes', note: 'Tongue goes UP high first (almost touching the top), then slides down. That squeeze is the Y.', fun: 'elevator',
           keys: [{ t: 0, h: .2, f: .5, jaw: .3, sp: .3 }, { t: .15, h: 1, f: 1, jaw: .08, sp: .75 }, { t: .45, h: 1, f: 1, jaw: .08, sp: .75 }, { t: .75, h: .55, f: .85, jaw: .45, sp: .45 }, { t: 1, h: .55, f: .85, jaw: .4, sp: .4 }] },
  ear:   { word: 'ear', note: 'No squeeze at the top! The tongue starts lower. Compare it with “year”.', fun: 'elevator',
           keys: [{ t: 0, h: .2, f: .5, jaw: .3, sp: .3 }, { t: .2, h: .7, f: .85, jaw: .25, sp: .5 }, { t: .75, h: .4, f: .5, jaw: .4, sp: .3 }, { t: 1, h: .4, f: .5, jaw: .4, sp: .3 }] },
  year:  { word: 'year', note: 'Y-ear: squeeze at the top first, then “ear”.', fun: 'elevator',
           keys: [{ t: 0, h: .2, f: .5, jaw: .3, sp: .3 }, { t: .15, h: 1, f: 1, jaw: .08, sp: .75 }, { t: .4, h: 1, f: 1, jaw: .08, sp: .75 }, { t: .6, h: .7, f: .85, jaw: .25, sp: .5 }, { t: .9, h: .4, f: .5, jaw: .4, sp: .3 }, { t: 1, h: .4, f: .5, jaw: .4, sp: .3 }] },
  my:    { word: 'my', note: 'Lips close for M. Then the jaw drops BIG (“ah”) and springs back up (“ee”).', fun: 'yoyo',
           keys: [{ t: 0, h: .3, f: .5, jaw: .05, sp: .2, lc: 1 }, { t: .2, h: .3, f: .5, jaw: .05, sp: .2, lc: 1 }, { t: .4, h: .05, f: .3, jaw: 1, sp: .2 }, { t: .55, h: .05, f: .3, jaw: 1, sp: .2 }, { t: .9, h: .85, f: .9, jaw: .25, sp: .55 }, { t: 1, h: .85, f: .9, jaw: .25, sp: .55 }] },
  happy: { word: 'happy', note: 'At the end, the tongue stays high and forward, the jaw nearly closed: a short smile “ee”.', fun: 'smile',
           keys: [{ t: 0, h: .1, f: .7, jaw: .7, sp: .5 }, { t: .3, h: .1, f: .7, jaw: .7, sp: .5 }, { t: .45, h: .3, f: .5, jaw: .05, sp: .2, lc: 1 }, { t: .6, h: .3, f: .5, jaw: .05, sp: .2, lc: 1 }, { t: .75, h: .95, f: .95, jaw: .1, sp: 1 }, { t: 1, h: .95, f: .95, jaw: .1, sp: 1 }] },
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
function at(keys: K[], t: number): K {
  for (let i = 1; i < keys.length; i++) if (t <= keys[i].t) {
    const a = keys[i - 1], b = keys[i], u = (t - a.t) / Math.max(.001, b.t - a.t), e = u * u * (3 - 2 * u);
    return { t, h: lerp(a.h, b.h, e), f: lerp(a.f, b.f, e), jaw: lerp(a.jaw, b.jaw, e), sp: lerp(a.sp, b.sp, e), lc: lerp(a.lc || 0, b.lc || 0, e) };
  }
  return keys[keys.length - 1];
}

/* Side cutaway: palate above, tongue on the jaw. part = which layer is bright */
function SideView({ k, part }: { k: K; part: string }) {
  const dim = (p: string) => (part === 'all' || part === 'fun' || part === p ? 1 : .18);
  const ang = k.jaw * 14;
  const tipX = lerp(128, 92, k.f), humpX = lerp(150, 118, k.f), humpY = lerp(160, 96, k.h);
  return (
    <svg viewBox="0 0 260 220" style={{ width: '100%', maxWidth: 340 }}>
      <rect x="0" y="0" width="260" height="220" rx="22" fill="#fff6e6" />
      {/* head + palate (fixed) */}
      <path d="M60 40 Q140 10 210 60 L215 110 Q200 100 180 92 Q140 78 100 84 L72 90 Q66 70 60 40Z" fill="#f2c9a0" />
      <path d="M72 90 Q100 80 140 80 Q175 84 196 100" fill="none" stroke="#b5654a" strokeWidth="5" strokeLinecap="round" />
      <text x="128" y="72" fontSize="10" fill="#8a4a35" textAnchor="middle">roof of mouth</text>
      <path d="M66 86 Q58 84 52 92 Q60 98 72 96Z" fill="#e57373" opacity={dim('lips') * (1 - (k.lc || 0) * .2)} />
      {/* lower jaw group rotates on the hinge */}
      <g transform={`rotate(${ang} 200 100)`}>
        <g opacity={dim('jaw')}>
          <path d="M60 128 Q70 175 120 188 Q175 192 205 150 L200 112 Q170 140 130 140 Q95 140 74 124Z" fill="#f2c9a0" stroke="#d29b6c" strokeWidth="2" />
          <circle cx="200" cy="100" r="6" fill="#1d3557" />
        </g>
        <path d={`M66 ${124 - (k.lc || 0) * 26} Q56 126 54 116 Q62 108 72 112Z`} fill="#e57373" opacity={dim('lips')} />
        <path d={`M190 138 Q${humpX + 30} ${humpY - 4} ${humpX} ${humpY} Q${tipX + 6} ${humpY + 6} ${tipX} ${lerp(130, 112, k.h)} Q${tipX + 10} 140 140 142 Q170 144 190 138Z`}
          fill="#ef6f8f" stroke="#c2456a" strokeWidth="2.5" opacity={dim('tongue')} />
      </g>
      {k.h > .93 && <text x="118" y="104" fontSize="16" textAnchor="middle">✨</text>}
    </svg>
  );
}
/* Front view: lips spread and open */
function FrontLips({ k, part }: { k: K; part: string }) {
  const w = lerp(36, 62, k.sp), open = (1 - (k.lc || 0)) * lerp(4, 34, k.jaw);
  const op = part === 'all' || part === 'fun' || part === 'lips' ? 1 : .2;
  return (
    <svg viewBox="0 0 160 120" style={{ width: '100%', maxWidth: 200, opacity: op }}>
      <circle cx="80" cy="60" r="56" fill="#f2c9a0" />
      <ellipse cx="80" cy="64" rx={w} ry={open / 2 + 9} fill="#e57373" />
      <ellipse cx="80" cy="64" rx={w - 9} ry={Math.max(.5, open / 2)} fill="#5b1f2a" />
      {open > 6 && <rect x={80 - (w - 14)} y={64 - open / 2} width={(w - 14) * 2} height="5" rx="2" fill="#fff" />}
    </svg>
  );
}

/* which Y job each Mouth Lab word shows ("ear" has no Y: it is the comparison) */
const LAB_JOB: Record<string, Job | null> = { yes: 'j', year: 'j', ear: null, my: 'ai', happy: 'ee' };
/* when each sound starts and ends on the 0–1 timeline (before the first one: mouth getting ready, no sound yet) */
type Ph = { a: number; b: number; label: string; c: string };
const PH: Record<string, Ph[]> = {
  yes:   [{ a: .12, b: .45, label: 'Y squeeze /j/', c: '#e8483b' }, { a: .45, b: .8, label: 'e /ɛ/', c: '#457b9d' }, { a: .8, b: 1, label: 's', c: '#8d99ae' }],
  ear:   [{ a: .15, b: .75, label: 'ea /ɪə/', c: '#457b9d' }, { a: .75, b: 1, label: 'r', c: '#8d99ae' }],
  year:  [{ a: .12, b: .42, label: 'Y squeeze /j/', c: '#e8483b' }, { a: .42, b: .8, label: 'ea /ɪə/', c: '#457b9d' }, { a: .8, b: 1, label: 'r', c: '#8d99ae' }],
  my:    [{ a: .08, b: .3, label: 'm (lips shut)', c: '#8d99ae' }, { a: .3, b: .6, label: 'a /a/', c: '#c77a1e' }, { a: .6, b: 1, label: 'y → /ɪ/ (= /aɪ/)', c: '#c77a1e' }],
  happy: [{ a: .08, b: .35, label: 'ha /hæ/', c: '#457b9d' }, { a: .35, b: .6, label: 'pp (lips shut)', c: '#8d99ae' }, { a: .6, b: 1, label: 'y /i/', c: '#d24f9b' }],
};
/* reference vowels for the scales: where "ee" and "ah" sit */
const REF = { ee: { h: .95, jaw: .1, sp: .9 }, ah: { h: .05, jaw: .95, sp: .2 } };
const METERS = [
  { key: 'h', part: 'tongue', label: '👅 Tongue height', lo: 'low', hi: 'touching the top' },
  { key: 'jaw', part: 'jaw', label: '🦴 Jaw opening', lo: 'closed', hi: 'wide open' },
  { key: 'sp', part: 'lips', label: '👄 Lip spread (smile)', lo: 'relaxed', hi: 'big smile' },
] as const;
function Meter({ label, v, lo, hi, refs, on }: { label: string; v: number; lo: string; hi: string; refs: { ee: number; ah: number }; on: boolean }) {
  const x = (n: number) => `${n * 100}%`;
  return (
    <div className={'ml-meter' + (on ? ' is-on' : '')}>
      <div className="ml-mlabel"><span>{label}</span><b>{(v * 10).toFixed(1)}<small> / 10</small></b></div>
      <div className="ml-track">
        <div className="ml-fill" style={{ width: x(v) }} />
        {[0, 2, 4, 6, 8, 10].map(n => <i key={n} className="ml-tick" style={{ left: x(n / 10) }}><em>{n}</em></i>)}
        <span className="ml-ref ee" style={{ left: x(refs.ee) }}>ee</span>
        <span className="ml-ref ah" style={{ left: x(refs.ah) }}>ah</span>
        <span className="ml-dot" style={{ left: x(v) }} />
      </div>
      <div className="ml-ends"><span>{lo}</span><span>{hi}</span></div>
    </div>
  );
}
function Timeline({ w, t }: { w: string; t: number }) {
  const ph = PH[w], s0 = ph[0].a, x = (n: number) => `${n * 100}%`;
  const now = t > 1 ? null : ph.find(p => t >= p.a && t < p.b) || (t >= 1 ? ph[ph.length - 1] : null);
  return (
    <div className="ml-time">
      <div className="ml-now">{t > 1 ? '⏹ END: the sound is finished' : t < s0 ? '🤫 Getting ready (no sound yet)' : <>🔊 Now: <b style={{ color: now?.c }}>{now?.label}</b></>}</div>
      <div className="ml-tbar">
        <div className="ml-seg quiet" style={{ left: 0, width: x(s0) }} />
        {ph.map((p, i) => <div key={i} className="ml-seg" style={{ left: x(p.a), width: x(p.b - p.a), background: p.c }}><span>{p.label}</span></div>)}
        <div className="ml-flag" style={{ left: x(s0) }}>▶ START</div>
        <div className="ml-flag end" style={{ left: '100%' }}>END ■</div>
        <div className="ml-head" style={{ left: x(Math.min(1, t)) }} />
      </div>
    </div>
  );
}
function useClock(play: boolean, speed: number, onLoop?: () => void) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!play) return; let raf = 0, last = performance.now();
    const loop = (now: number) => { setT(p => { let n = p + (now - last) / 1000 * speed / 1.6; if (n > 1.25) { n = 0; onLoop?.(); } return n; }); last = now; raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, [play, speed]);
  return [t, setT] as const;
}
function WordChip({ w }: { w: string }) {
  const j = LAB_JOB[w];
  return <>{w} <small className="ml-job" style={{ background: j ? JOBS[j].color : '#8d99ae' }}>{j ? `${JOBS[j].hat} ${JOBS[j].ipa}` : 'no Y'}</small></>;
}

function MouthLab({ start = 'yes' }: { start?: string }) {
  const [snd, setSnd] = useState(start), [part, setPart] = useState('tongue'), [speed, setSpeed] = useState(.5);
  const [play, setPlay] = useState(true), [cmp, setCmp] = useState(false), dinged = useRef(false);
  const [t, setT] = useClock(play, speed, () => { dinged.current = false; });
  const m = MOUTH[snd], k = at(m.keys, Math.min(1, t));
  useEffect(() => { if (part === 'fun' && m.fun === 'elevator' && k.h > .97 && !dinged.current) { dinged.current = true; sfx.coin(); } }, [k.h, part, m.fun]);
  const pick = (s: string) => { setCmp(false); setSnd(s); setT(0); say(MOUTH[s].word); };
  const panel = (w: string, kk: K) => (
    <div className="ml-panel">
      {cmp && <div className="ml-ptitle"><WordChip w={w} /></div>}
      <div className="ml-views"><SideView k={kk} part={part} /><div className="ml-front"><FrontLips k={kk} part={part} /></div></div>
      <Timeline w={w} t={t} />
      {METERS.map(mm => <Meter key={mm.key} label={mm.label} v={(kk as any)[mm.key]} lo={mm.lo} hi={mm.hi} refs={{ ee: (REF.ee as any)[mm.key], ah: (REF.ah as any)[mm.key] }} on={part === mm.part || part === 'all' || part === 'fun'} />)}
    </div>
  );
  return (
    <div className="ml">
      <div className="ml-row">
        {Object.keys(MOUTH).map(s => <button key={s} className={'ml-pill' + (s === snd && !cmp ? ' is-on' : '')} onClick={() => pick(s)}><WordChip w={s} /></button>)}
        <button className={'ml-pill cmp' + (cmp ? ' is-on' : '')} onClick={() => { setCmp(c => !c); setT(0); say(cmp ? MOUTH[snd].word : 'year, ear'); }}>⚖️ Compare: year vs ear</button>
      </div>
      <div className="ml-row">
        {[['lips', '👄 Lips'], ['tongue', '👅 Tongue'], ['jaw', '🦴 Jaw'], ['all', '🎬 All together'], ['fun', '🎉 Fun mode']].map(([p, l]) => <button key={p} className={'ml-pill' + (p === part ? ' is-on' : '')} onClick={() => setPart(p)}>{l}</button>)}
      </div>
      {cmp
        ? <div className="ml-two">{panel('year', at(MOUTH.year.keys, Math.min(1, t)))}{panel('ear', at(MOUTH.ear.keys, Math.min(1, t)))}</div>
        : panel(snd, k)}
      {!cmp && part === 'fun' && <div style={{ display: 'flex', justifyContent: 'center' }}>
        {m.fun === 'elevator' && <Gauge label="🛗 Tongue Elevator" v={k.h} top="Top floor! ding!" />}
        {m.fun === 'yoyo' && <Gauge label="🪀 Jaw Yo-yo" v={k.jaw} top="Big drop!" />}
        {m.fun === 'smile' && <Gauge label="😁 Smile Meter" v={k.sp} top="Super smile!" />}
      </div>}
      <p className="ml-note">{cmp ? <><b>year</b> starts with the tongue squeezed right up at 10 (the Y). <b>ear</b> never gets there: it starts lower, at about 7. Watch the two red and blue bars.</> : <><b>{m.word}</b>: {m.note}</>}</p>
      <div className="ml-row">
        <button className="ml-pill" onClick={() => { setT(0); dinged.current = false; say(cmp ? 'year, ear' : m.word); }}>🔊 Hear it</button>
        <button className="ml-pill" onClick={() => setPlay(p => !p)}>{play ? '⏸ Pause' : '▶ Play'}</button>
        <label className="ml-speed">🐢 <input type="range" min=".25" max="1" step=".25" value={speed} onChange={e => setSpeed(+e.target.value)} /> 🐇 {speed}×</label>
      </div>
      <style>{`
.ml{text-align:center}.ml-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:0 0 10px;align-items:center}
.ml-pill{padding:9px 16px;border-radius:999px;border:none;font-weight:700;font-size:15px;background:#e9eef6;color:#1d3557;cursor:pointer;font-family:inherit}
.ml-pill.is-on{background:#1d3557;color:#fff}.ml-pill.cmp{background:#fff3c4}.ml-pill.cmp.is-on{background:#e9a800;color:#fff}
.ml-job{display:inline-block;margin-left:4px;padding:1px 7px;border-radius:999px;color:#fff;font-size:12px;font-weight:800;vertical-align:1px}
.ml-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:760px){.ml-two{grid-template-columns:1fr}}
.ml-panel{background:#fff;border-radius:22px;padding:12px;box-shadow:0 6px 18px rgba(29,53,87,.08);max-width:640px;margin:0 auto}
.ml-ptitle{font-size:20px;font-weight:800;margin-bottom:4px}
.ml-views{display:flex;gap:8px;align-items:center;justify-content:center}.ml-views>svg{flex:1.6}.ml-front{flex:1;max-width:180px}
.ml-time{margin:8px 4px 14px}.ml-now{font-size:15px;min-height:22px;margin-bottom:22px}
.ml-tbar{position:relative;height:26px;border-radius:8px;background:#f1f3f7}
.ml-seg{position:absolute;top:0;height:100%;border-left:2px solid #fff;display:flex;align-items:center;justify-content:center;overflow:hidden}
.ml-seg span{color:#fff;font-size:11px;font-weight:800;white-space:nowrap;padding:0 3px}.ml-seg.quiet{background:repeating-linear-gradient(45deg,#e3e7ee 0 6px,#f1f3f7 6px 12px)}
.ml-flag{position:absolute;top:-20px;transform:translateX(-50%);font-size:11px;font-weight:900;color:#2a9d8f;white-space:nowrap}.ml-flag.end{color:#e76f51;transform:translateX(-90%)}
.ml-head{position:absolute;top:-4px;bottom:-4px;width:4px;margin-left:-2px;border-radius:2px;background:#1d3557}
.ml-meter{margin:10px 8px 14px;opacity:.4;transition:opacity .2s}.ml-meter.is-on{opacity:1}
.ml-mlabel{display:flex;justify-content:space-between;align-items:baseline;font-size:14px;font-weight:700;margin-bottom:22px}.ml-mlabel b{font-size:18px}.ml-mlabel small{font-size:11px;opacity:.6}
.ml-track{position:relative;height:14px;border-radius:8px;background:#e9eef6}.ml-fill{position:absolute;left:0;top:0;bottom:0;border-radius:8px;background:linear-gradient(90deg,#f4a261,#2a9d8f)}
.ml-tick{position:absolute;top:14px;width:1px;height:5px;background:#8d99ae}.ml-tick em{position:absolute;top:5px;left:-4px;font-size:10px;font-style:normal;color:#8d99ae}
.ml-ref{position:absolute;top:-19px;z-index:1;transform:translateX(-50%);font-size:10px;font-weight:800;padding:0 4px;border-radius:5px;color:#fff}.ml-ref.ee{background:#d24f9b}.ml-ref.ah{background:#c77a1e}
.ml-dot{position:absolute;top:-4px;width:22px;height:22px;margin-left:-11px;border-radius:50%;background:#1d3557;border:3px solid #fff;box-shadow:0 2px 5px rgba(0,0,0,.25)}
.ml-ends{display:flex;justify-content:space-between;font-size:11px;opacity:.6;margin-top:20px}
.ml-note{font-size:17px;margin:10px auto;max-width:600px}.ml-speed{font-size:14px}`}</style>
    </div>
  );
}
function Gauge({ label, v, top }: { label: string; v: number; top: string }) {
  return (
    <div style={{ width: 190, margin: '6px auto' }}>
      <div style={{ fontWeight: 700, fontSize: 14 }}>{label}</div>
      <div style={{ height: 16, background: '#e9eef6', borderRadius: 9, overflow: 'hidden' }}><div style={{ width: `${v * 100}%`, height: '100%', background: v > .93 ? '#2a9d8f' : '#f4a261', transition: 'width .05s' }} /></div>
      <div style={{ fontSize: 13, height: 18 }}>{v > .93 ? top : ''}</div>
    </div>
  );
}

/* ---------- 🎵 the Groove: a sung song (ACE-Step 1.5, scripts/colab/ygroove_song.py) as a karaoke stage ---------- */
/* SONG = the short spoken lines kept for the voice pack (scripts/voice-ygroove.ts) */
export const SONG: { job: Job; line: string; ys: string[] }[] = [
  { job: 'j', line: 'Y, Y, what do you say? Yes! Yellow! Yo-yo! Yay!', ys: [] },
  { job: 'ai', line: 'Fly, fly, up in the sky. My kite says bye-bye!', ys: [] },
  { job: 'ee', line: 'Happy, sunny, funny baby. Y says ee at the end, maybe!', ys: [] },
];
/* must match LYRICS in scripts/colab/ygroove_song.py */
export const LYRICS: { part: string; lines: string[] }[] = [
  { part: 'Verse 1', lines: ['Y, Y, what do you say?', 'Yes! Yellow! Yo-yo! Yay!', 'You and me, young and free,', 'Y slides in so easily!'] },
  { part: 'Chorus', lines: ['Fly, fly, up in the sky,', 'My kite waves bye-bye!', 'Why, oh why? Try, try, try!', 'Y can fly up high!'] },
  { part: 'Verse 2', lines: ['Happy, sunny, funny baby,', 'Candy, party, crazy daisy,', 'At the end, Y says "ee",', 'Happy, happy, you and me!'] },
  { part: 'Outro', lines: ['Y, Y, three jobs today,', 'Yes! Fly! Happy! Hooray!'] },
];
const AI_WORDS = new Set(['my', 'fly', 'sky', 'why', 'try', 'cry', 'dry', 'shy', 'by']);
const ALIAS: Record<string, string> = { e: 'ee', '3': 'three' }; // how Whisper writes some sung words
const norm = (w: string) => { const n = w.toLowerCase().replace(/[^a-z0-9']/g, ''); return ALIAS[n] || n.replace(/[0-9]/g, ''); };
/** which job a Y does in this word (null = no Y job, e.g. "say", "today") */
export function jobOf(raw: string): Job | null {
  const w = norm(raw); if (!w || w === 'y') return null;
  if (/^(bye)+$/.test(w)) return 'ai';
  if (/^y[aeiou]/.test(w)) return 'j';
  if (/[^aeo]ye?$/.test(w)) return AI_WORDS.has(w) ? 'ai' : 'ee';
  if (w === 'ee') return 'ee';
  return null;
}
type Tok = { w: string; line: number; s: number };
export function buildToks(words: { w: string; s: number }[] | null): { toks: Tok[]; lineStart: number[] } {
  const toks: Tok[] = []; let li = 0;
  LYRICS.forEach(sec => sec.lines.forEach(l => { l.split(' ').forEach(w => toks.push({ w, line: li, s: -1 })); li++; }));
  if (words) { // walk the sung words and match them in order to the lyric words
    let k = 0;
    for (const sw of words) { const n = norm(sw.w); for (let j = k; j < Math.min(toks.length, k + 4); j++) if (norm(toks[j].w) === n) { toks[j].s = sw.s; k = j + 1; break; } }
    for (let i = 1; i < toks.length; i++) if (toks[i].s < 0) toks[i].s = toks[i - 1].s; // unmatched: same time as the word before
  }
  const lineStart: number[] = []; toks.forEach(t => { if (lineStart[t.line] == null && t.s >= 0) lineStart[t.line] = t.s; });
  return { toks, lineStart };
}
const ALL_LINES = LYRICS.flatMap((sec, si) => sec.lines.map(l => ({ l, part: sec.part, si })));

function Groove({ onDone }: { onDone: () => void }) {
  const audio = useRef<HTMLAudioElement | null>(null), lyric = useLyricDelay();
  const [words, setWords] = useState<any[] | null>(null), [ok, setOk] = useState(true);
  const [t, setT] = useState(0), [playing, setPlaying] = useState(false);
  const song = useSong('/ygroove/song.mp3');
  useEffect(() => { fetch('/ygroove/song.json').then(r => r.ok ? r.json() : null).then(setWords).catch(() => setWords(null)); }, []);
  useEffect(() => { let raf = 0; const f = () => { if (audio.current) setT(Math.max(0, audio.current.currentTime - lyric.ref.current)); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []);
  useEffect(() => () => { audio.current?.pause(); }, []);
  const { toks, lineStart } = useMemo(() => buildToks(words), [words]);
  let cur = -1; lineStart.forEach((s, i) => { if (s != null && t >= s - .05) cur = i; });
  if (!playing && t === 0) cur = -1;
  const show = cur < 0 ? 0 : cur, sec = ALL_LINES[show];
  const toggle = () => { const a = audio.current; if (!a || !song.url) return; if (a.paused) { a.play().then(() => setPlaying(true)).catch(() => setOk(false)); } else { a.pause(); setPlaying(false); } };
  const Line = ({ i, big }: { i: number; big: boolean }) => {
    const lt = toks.filter(x => x.line === i);
    return (
      <div className={'yg-line' + (big ? ' is-now' : '')}>
        {lt.map((x, j) => {
          const job = jobOf(x.w), sung = big && playing && x.s >= 0 && t >= x.s;
          return <span key={j} className={'yg-w' + (sung ? ' is-sung' : '') + (job ? ' is-y' : '')} style={job ? { ['--c' as any]: JOBS[job].color } : undefined}>
            {x.w}{job && sung && <i className="yg-hat">{JOBS[job].hat}</i>}</span>;
        })}
      </div>
    );
  };
  return (
    <div className="yg-stage" style={{ position: 'relative' }}>
      {!song.url && <SongLoading pct={song.pct} failed={song.failed} retry={song.retry} icon="🎤" />}
      <audio ref={audio} src={song.url || undefined} preload="auto" onEnded={() => { setPlaying(false); setT(0); }} onError={() => setOk(false)} />
      <div className="yg-top">
        <span className="yg-part">{cur < 0 ? '🎤 Sing along!' : sec.part}</span>
        <div className="yg-legend">{(Object.keys(JOBS) as Job[]).map(j => <span key={j} style={{ background: JOBS[j].color }}>{JOBS[j].hat} {JOBS[j].ipa}</span>)}</div>
      </div>
      <div className="yg-lyrics">
        {show > 0 && <Line i={show - 1} big={false} />}
        <Line i={show} big={true} />
        {show + 1 < ALL_LINES.length && <Line i={show + 1} big={false} />}
      </div>
      <div className="yg-controls">
        <button className={'yg-play' + (playing ? ' is-on' : '')} onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? '❚❚' : '▶'}</button>
        <div className="yg-bar"><div style={{ width: `${audio.current && audio.current.duration ? (t / audio.current.duration) * 100 : 0}%` }} /></div>
        <KaraokeTools audio={audio} lyric={lyric} dark={false} />
        <button className="ua-btn" onClick={() => { audio.current?.pause(); setPlaying(false); onDone(); }}>👄 Mouth Lab →</button>
      </div>
      {!ok && song.url && <p style={{ textAlign: 'center', opacity: .7 }}>Tap ▶ to play the song.</p>}
      <style>{`
.yg-stage{max-width:760px;margin:0 auto;border-radius:28px;padding:18px 18px 16px;background:linear-gradient(160deg,#fff7e0,#ffe9f2 55%,#e6f3ff);box-shadow:0 10px 30px rgba(29,53,87,.12)}
.yg-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.yg-part{font-weight:800;font-size:15px;letter-spacing:.06em;text-transform:uppercase;color:#1d3557;background:#fff;padding:6px 14px;border-radius:999px}
.yg-legend{display:flex;gap:6px}.yg-legend span{color:#fff;font-weight:800;font-size:14px;padding:5px 10px;border-radius:999px}
.yg-lyrics{min-height:190px;display:flex;flex-direction:column;justify-content:center;gap:10px;margin:16px 0;text-align:center}
.yg-line{font-size:clamp(16px,2.6vw,22px);font-weight:700;color:#1d3557;opacity:.35;transition:all .3s}
.yg-line.is-now{font-size:clamp(26px,4.6vw,42px);opacity:1;line-height:1.35}
.yg-w{display:inline-block;margin:0 .14em;position:relative;transition:color .15s,transform .15s}
.yg-line.is-now .yg-w{color:#9aa7b8}.yg-line.is-now .yg-w.is-sung{color:#1d3557;transform:translateY(-2px)}
.yg-w.is-y{color:var(--c)!important;font-weight:900}
.yg-line.is-now .yg-w.is-y.is-sung{background:var(--c);color:#fff!important;padding:0 .25em;border-radius:12px;animation:ygPop .35s}
.yg-hat{position:absolute;left:50%;top:-1.05em;transform:translateX(-50%);font-style:normal;font-size:.7em;animation:ygHop .54s infinite alternate}
.yg-controls{display:flex;align-items:center;gap:12px}
.yg-play{width:64px;height:64px;border-radius:50%;border:none;font-size:24px;color:#fff;background:#e8483b;box-shadow:0 6px 0 #b8322a;cursor:pointer;flex:none}
.yg-play:active{transform:translateY(4px);box-shadow:0 2px 0 #b8322a}.yg-play.is-on{background:#2a9d8f;box-shadow:0 6px 0 #1e7268}
.yg-bar{flex:1;height:10px;border-radius:9px;background:rgba(29,53,87,.12);overflow:hidden}.yg-bar div{height:100%;background:linear-gradient(90deg,#e8483b,#c77a1e,#d24f9b)}
@keyframes ygPop{0%{transform:scale(.8)}70%{transform:scale(1.15)}100%{transform:scale(1) translateY(-2px)}}
@keyframes ygHop{from{transform:translate(-50%,0) rotate(-8deg)}to{transform:translate(-50%,-6px) rotate(8deg)}}
@keyframes ygBounce{from{transform:translateY(0) rotate(-6deg)}to{transform:translateY(-6px) rotate(6deg)}}`}</style>
    </div>
  );
}

/* Flow downloads may be .png or .jpg: try each, then hide */
const PICS = ['/ygroove/title.webp', '/ygroove/title.png', '/ygroove/title.jpg', '/ygroove/title.jpeg'];
function nextPic(e: any) { const im = e.target as HTMLImageElement; const n = +(im.dataset.n || 0) + 1; if (n < PICS.length) { im.dataset.n = String(n); im.src = PICS[n]; } else im.style.display = 'none'; }
/* ---------- 🎩 Y Has Three Jobs ---------- */
function ThreeJobs({ ctx, onRestart }: { ctx: GameCtx; onRestart: () => void }) {
  const [rounds] = useState(() => {
    const all = (Object.keys(WORDS) as Job[]).flatMap(j => WORDS[j].map(w => ({ w, j })));
    return all.sort(() => Math.random() - .5).slice(0, 10);
  });
  const [i, setI] = useState(0), [score, setScore] = useState(0), [pick, setPick] = useState<Job | null>(null);
  const cur = rounds[i], silent = i >= 5; // level 2: watch the mouth, no sound
  const mouthKey = cur && (cur.j === 'j' ? 'yes' : cur.j === 'ai' ? 'my' : 'happy');
  useEffect(() => { if (cur && !silent) setTimeout(() => say(cur.w), 300); }, [i]);
  if (!cur) {
    const win = score >= 9;
    return (
      <div style={{ textAlign: 'center' }}>
        <img src="/ygroove/title.webp" alt="" onError={nextPic} style={{ width: '100%', maxWidth: 560, borderRadius: 20, filter: win ? 'none' : 'grayscale(.7)' }} />
        <h2 style={{ fontSize: 30 }}>{win ? '🎉 Y Party unlocked!' : `${score} / 10. Get 9 to open the party!`}</h2>
        {win && <p style={{ fontSize: 18 }}>Gama 🧢, Kitsune 🤠 and Usagi 🥳 are dancing with you!</p>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button className="ua-btn" onClick={onRestart}>🔁 Play again</button>
          <button className="ua-btn" onClick={() => ctx.finish(score, 10, { title: 'Y Has Three Jobs' })}>✅ Finish</button>
        </div>
      </div>
    );
  }
  const choose = (j: Job) => {
    if (pick) return; setPick(j); const ok = j === cur.j; ctx.record(cur.w, ok);
    if (ok) { setScore(s => s + 1); sfx.good(); } else sfx.bad();
    if (silent) say(cur.w);
    setTimeout(() => { setPick(null); setI(n => n + 1); if (i + 1 >= 10 && score + (ok ? 1 : 0) >= 9) sfx.win(); }, ok ? 1100 : 2200);
  };
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 15, opacity: .8 }}>{i + 1} / 10 · ⭐ {score} {silent && '· 🙈 Level 2: no sound! Watch the mouth.'}</div>
      {silent ? <div style={{ maxWidth: 300, margin: '0 auto' }}><MouthLabMini k={mouthKey} key={i} /></div>
        : <button className="ua-btn" style={{ fontSize: 34, margin: 12 }} onClick={() => say(cur.w)}>🔊 {ctx.choice === 'word' || pick ? cur.w : '???'}</button>}
      {pick && <div style={{ fontSize: 28, fontWeight: 800, color: pick === cur.j ? '#2a9d8f' : '#e76f51' }}>{cur.w} → {JOBS[cur.j].hat} {JOBS[cur.j].ipa}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, maxWidth: 640, margin: '14px auto' }}>
        {(Object.keys(JOBS) as Job[]).map(j => (
          <button key={j} onClick={() => choose(j)} style={{ border: 'none', borderRadius: 22, padding: '14px 6px', background: pick && j === cur.j ? '#2a9d8f' : JOBS[j].color, color: '#fff', cursor: 'pointer', transform: pick === j ? 'scale(1.08)' : 'none', transition: 'transform .15s' }}>
            <div style={{ fontSize: 46, animation: 'ygBounce .6s infinite alternate' }}>{JOBS[j].hat}</div>
            <div style={{ fontSize: 18, fontWeight: 800 }}>{JOBS[j].label}</div>
            <div style={{ fontSize: 14 }}>{JOBS[j].ipa} · {JOBS[j].who}</div>
            <div style={{ fontSize: 12, opacity: .9 }}>{JOBS[j].ja}</div>
          </button>
        ))}
      </div>
      <style>{'@keyframes ygBounce{from{transform:translateY(0) rotate(-6deg)}to{transform:translateY(-6px) rotate(6deg)}}'}</style>
    </div>
  );
}
function MouthLabMini({ k: key }: { k: string }) {
  const [t, setT] = useState(0);
  useEffect(() => { let raf = 0, s = performance.now(); const f = (n: number) => { setT(((n - s) / 2200) % 1.3); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []);
  const k = at(MOUTH[key].keys, Math.min(1, t));
  return <div style={{ display: 'flex', alignItems: 'center' }}><SideView k={k} part="all" /><FrontLips k={k} part="all" /></div>;
}

export function YGroove({ ctx }: { ctx: GameCtx }) {
  const [stage, setStage] = useState<'groove' | 'lab' | 'jobs'>('groove'), [run, setRun] = useState(0);
  const tab = (s: typeof stage, l: string) => <button className="ua-btn" style={{ opacity: stage === s ? 1 : .55 }} onClick={() => { stopSpeech(); setStage(s); }}>{l}</button>;
  return (
    <div style={{ padding: 8 }}>
      {stage === 'groove' && <img src="/ygroove/title.webp" alt="Clay friends dancing around a giant letter Y" onError={nextPic} style={{ display: 'block', width: '100%', maxWidth: 620, margin: '0 auto 10px', borderRadius: 22 }} />}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
        {tab('groove', '🎵 1 Groove')}{tab('lab', '👄 2 Mouth Lab')}{tab('jobs', '🎩 3 Three Jobs')}
      </div>
      {stage === 'groove' && <Groove onDone={() => setStage('lab')} />}
      {stage === 'lab' && <><MouthLab /><div style={{ textAlign: 'center', marginTop: 18 }}><button className="yg-go" onClick={() => setStage('jobs')}><span>🎩</span> Play: Y Has Three Jobs <span>→</span></button></div><style>{'.yg-go{display:inline-flex;align-items:center;gap:12px;padding:16px 30px;border:none;border-radius:999px;font-weight:800;font-size:22px;font-family:inherit;color:#fff;cursor:pointer;background:linear-gradient(90deg,#e8483b,#c77a1e,#d24f9b);box-shadow:0 7px 0 #8f2f6a,0 12px 24px rgba(210,79,155,.3);transition:transform .1s,box-shadow .1s}.yg-go:hover{transform:translateY(-2px)}.yg-go:active{transform:translateY(5px);box-shadow:0 2px 0 #8f2f6a}.yg-go span{font-size:26px}'}</style></>}
      {stage === 'jobs' && <ThreeJobs key={run} ctx={ctx} onRestart={() => setRun(r => r + 1)} />}
    </div>
  );
}
