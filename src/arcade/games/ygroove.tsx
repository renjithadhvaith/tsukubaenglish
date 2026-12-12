// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* 🎵 Y Groove (Sounds tab, every grade): the letter Y has three jobs.
   1) Groove: a bouncy song with the clay cast (title art made in Google Flow: public/ygroove/title.webp)
   2) Mouth Lab: lips, tongue and jaw shown one at a time, then together, then a fun mode
   3) Y Has Three Jobs: hear (later: only see) a word and give it to the right hat. 9/10 unlocks the party.
   Only GameCtx, say() and sfx; the beat is made with Web Audio, no new dependencies. */
import { useEffect, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';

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

function MouthLab({ start = 'yes' }: { start?: string }) {
  const [snd, setSnd] = useState(start), [part, setPart] = useState('tongue'), [speed, setSpeed] = useState(.5);
  const [t, setT] = useState(0), [play, setPlay] = useState(true), dinged = useRef(false);
  const m = MOUTH[snd];
  useEffect(() => {
    if (!play) return; let raf = 0, last = performance.now();
    const loop = (now: number) => {
      setT(p => { let n = p + (now - last) / 1000 * speed / 1.6; if (n > 1.25) { n = 0; dinged.current = false; } return n; });
      last = now; raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, [play, speed]);
  const k = at(m.keys, Math.min(1, t));
  useEffect(() => { if (part === 'fun' && m.fun === 'elevator' && k.h > .97 && !dinged.current) { dinged.current = true; sfx.coin(); } }, [k.h, part, m.fun]);
  const replay = () => { setT(0); dinged.current = false; say(m.word); };
  const btn = (on: boolean) => ({ padding: '8px 14px', borderRadius: 999, border: 'none', fontWeight: 700, fontSize: 15, background: on ? '#1d3557' : '#e9eef6', color: on ? '#fff' : '#1d3557', cursor: 'pointer' });
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 8 }}>
        {Object.keys(MOUTH).map(s => <button key={s} style={btn(s === snd)} onClick={() => { setSnd(s); setT(0); say(MOUTH[s].word); }}>{s}</button>)}
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 10 }}>
        {[['lips', '👄 Lips'], ['tongue', '👅 Tongue'], ['jaw', '🦴 Jaw'], ['all', '🎬 All together'], ['fun', '🎉 Fun mode']].map(([p, l]) => <button key={p} style={btn(p === part)} onClick={() => setPart(p)}>{l}</button>)}
      </div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}>
        <SideView k={k} part={part} />
        <div>
          <FrontLips k={k} part={part} />
          {part === 'fun' && m.fun === 'elevator' && <Gauge label="🛗 Tongue Elevator" v={k.h} top="Top floor! ding!" />}
          {part === 'fun' && m.fun === 'yoyo' && <Gauge label="🪀 Jaw Yo-yo" v={k.jaw} top="Big drop!" />}
          {part === 'fun' && m.fun === 'smile' && <Gauge label="😁 Smile Meter" v={k.sp} top="Super smile!" />}
        </div>
      </div>
      <p style={{ fontSize: 17, margin: '8px auto', maxWidth: 520 }}><b>{m.word}</b>: {m.note}</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
        <button style={btn(false)} onClick={replay}>🔊 Hear it</button>
        <button style={btn(false)} onClick={() => setPlay(p => !p)}>{play ? '⏸ Pause' : '▶ Play'}</button>
        <label style={{ fontSize: 14 }}>🐢 <input type="range" min=".25" max="1" step=".25" value={speed} onChange={e => setSpeed(+e.target.value)} /> 🐇 {speed}×</label>
      </div>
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

/* ---------- 🎵 the Groove: a Web Audio bounce beat + karaoke lines ---------- */
export const SONG: { job: Job; line: string; ys: string[] }[] = [
  { job: 'j', line: 'Y, Y, what do you say? Yes! Yellow! Yo-yo! Yay!', ys: ['Y,', 'you', 'Yes!', 'Yellow!', 'Yo-yo!', 'Yay!'] },
  { job: 'ai', line: 'Fly, fly, up in the sky. My kite says bye-bye!', ys: ['Fly,', 'fly,', 'sky.', 'My', 'bye-bye!'] },
  { job: 'ee', line: 'Happy, sunny, funny baby. Y says ee at the end, maybe!', ys: ['Happy,', 'sunny,', 'funny', 'baby.', 'maybe!'] },
];
function useBeat(on: boolean, onBar: (bar: number) => void) {
  useEffect(() => {
    if (!on) return; let ctx: AudioContext | null = null, timer = 0, step = 0;
    try { ctx = new (window.AudioContext || (window as any).webkitAudioContext)(); } catch { return; }
    const bass = [196, 196, 247, 262, 220, 220, 196, 165];
    const note = (f: number, d: number, type: OscillatorType, g: number) => {
      const o = ctx!.createOscillator(), v = ctx!.createGain(); o.type = type; o.frequency.value = f;
      v.gain.setValueAtTime(g, ctx!.currentTime); v.gain.exponentialRampToValueAtTime(.0001, ctx!.currentTime + d);
      o.connect(v); v.connect(ctx!.destination); o.start(); o.stop(ctx!.currentTime + d);
    };
    const tick = () => { // 8th notes at 118 bpm
      const s = step % 8;
      if (s === 0 || s === 4) sfx.kick(); else sfx.hat();
      if (s % 2 === 0) note(bass[(step >> 1) % 8], .22, 'triangle', .09);
      if (s === 3 || s === 7) note(784 + (s === 7 ? 196 : 0), .08, 'square', .025); // boing sparkle
      if (s === 0) onBar(step >> 3);
      step++;
    };
    timer = window.setInterval(tick, 60000 / 118 / 2);
    return () => { clearInterval(timer); try { ctx!.close(); } catch { /* ignore */ } };
  }, [on]);
}
function Groove({ onDone }: { onDone: () => void }) {
  const [on, setOn] = useState(false), [line, setLine] = useState(-1);
  useBeat(on, bar => { if (bar % 2 === 0) { const l = (bar / 2) % (SONG.length + 1); if (l === SONG.length) { setLine(-1); return; } setLine(l); say(SONG[l].line); } });
  useEffect(() => () => stopSpeech(), []);
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ display: 'grid', gap: 10, maxWidth: 640, margin: '0 auto' }}>
        {SONG.map((s, i) => (
          <div key={i} style={{ padding: '10px 14px', borderRadius: 18, background: line === i ? JOBS[s.job].color : '#f4f6fb', color: line === i ? '#fff' : '#1d3557', transform: line === i ? 'scale(1.04)' : 'none', transition: 'all .25s', fontSize: 20, fontWeight: 700 }}>
            <span style={{ fontSize: 26, marginRight: 8, display: 'inline-block', animation: line === i ? 'ygBounce .5s infinite alternate' : 'none' }}>{JOBS[s.job].hat}</span>
            {s.line.split(' ').map((w, j) => <span key={j} style={{ textDecoration: s.ys.includes(w) ? 'underline wavy' : 'none' }}>{w} </span>)}
            <span style={{ fontSize: 14, opacity: .85, marginLeft: 6 }}>{JOBS[s.job].ipa}</span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 12, display: 'flex', gap: 10, justifyContent: 'center' }}>
        <button className="ua-btn" onClick={() => { setOn(o => !o); if (on) { setLine(-1); stopSpeech(); } }}>{on ? '⏹ Stop' : '🎵 Play the Y Groove'}</button>
        <button className="ua-btn" onClick={() => { setOn(false); stopSpeech(); onDone(); }}>👄 Next: Mouth Lab</button>
      </div>
      <style>{'@keyframes ygBounce{from{transform:translateY(0) rotate(-8deg)}to{transform:translateY(-8px) rotate(8deg)}}'}</style>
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
      {stage === 'lab' && <><MouthLab /><div style={{ textAlign: 'center', marginTop: 12 }}><button className="ua-btn" onClick={() => setStage('jobs')}>🎩 Play: Y Has Three Jobs</button></div></>}
      {stage === 'jobs' && <ThreeJobs key={run} ctx={ctx} onRestart={() => setRun(r => r + 1)} />}
    </div>
  );
}
