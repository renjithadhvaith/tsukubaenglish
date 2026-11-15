/* 🐻 Tsunagi (ツナギ), the Learning Hub mascot (v34, 2026-11).
   A cobalt-blue character: Mount Tsukuba twin-peak head, hidden A-L-T (A = body, L = nose, T = the pillar on her badge),
   three figures on the pillar = student, JTE and ALT, nine world scripts on the globe. She speaks with the 🎙️ American voice.
   Pictures: public/tsunagi/<pose>.webp (mouth painted over) + <pose>-m.webp (the mouth on its own), from Renjith's own transparent cut-outs (v34d).
   - Mouth flap: tsuSay() speaks a line (voice pack, else tablet voice) and tells every <Tsunagi listen> about each word.
   - Colour: follows the 🌓 town skin (only her blue body is recoloured; eyes, cheeks and badge never change).
   - Motion: CSS only (bob + squash, a little 3D sway, jump/spin for cheers, shake for oops). Stops for "reduce motion".
   - Speech bubbles are HTML, never baked into pictures. */
import { useEffect, useRef, useState } from 'react';
import { usePicsReady } from '../lib/picready';
import { store } from '../lib/core';
import { speakLine, stopSpeech } from '../lib/speech';
import './tsunagi.css';
import { TsukubaStage, useClayLook } from './tsukubastage'; /* v37: ⛰️ 3D Mount Tsukuba behind the greeting (🧸 Clay look) */

export type TsuPose = 'hero' | 'teacher' | 'tote' | 'lanyard' | 'plan' | 'globe' | 'chalk';
export type TsuMood = 'idle' | 'talk' | 'cheer' | 'oops' | 'think' | 'grab' | 'spin';
/** size of each picture (px) and the mouth box in % (left, top, width, height) */
export const TSU_POSES: Record<TsuPose, { w: number; h: number; m: [number, number, number, number] }> = {
  hero: { w: 573, h: 560, m: [43.98, 38.75, 12.74, 7.5] },
  teacher: { w: 428, h: 431, m: [42.29, 42.0, 14.25, 8.58] },
  tote: { w: 442, h: 427, m: [47.29, 41.69, 13.57, 8.43] },
  lanyard: { w: 404, h: 425, m: [47.28, 41.18, 14.6, 8.47] },
  plan: { w: 410, h: 415, m: [47.32, 42.41, 14.39, 8.67] },
  globe: { w: 505, h: 420, m: [42.18, 42.38, 11.88, 8.33] },
  chalk: { w: 448, h: 421, m: [45.76, 42.28, 13.39, 8.55] },
};
const BASE = '/tsunagi/';

/* ---------- colour per town skin ---------- */
/** body colour for each 🌓 skin; '' = her own cobalt (the original picture) */
export const TSU_SKIN: Record<string, string> = {
  plain: '', sunny: '#FF9A1F', night: '#5B5BFF', snow: '#3FA7F2', sakura: '#F06FA6', beach: '#14B8A6',
  neon: '#B44DFF', deep: '#6D5BFF', alien: '#2FC864', starry: '#2F6BFF', desert: '#E0703A',
};
export function tsuColor(): string {
  if (typeof window === 'undefined') return '';
  if (store.get<boolean>('tsu.fixed', false)) return '';
  return TSU_SKIN[store.get<string>('townSkin', 'plain')] ?? '';
}
const tintCache = new Map<string, Promise<string>>();
function hex(c: string): [number, number, number] { const n = parseInt(c.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
/** a recoloured copy of a picture: only strong cobalt pixels change, keeping their light and shade */
export function tintedSrc(src: string, color: string): Promise<string> {
  const key = src + '|' + color;
  const got = tintCache.get(key); if (got) return got;
  const p = new Promise<string>(resolve => {
    try {
      const img = new Image(); img.decoding = 'async';
      img.onload = () => {
        try {
          const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
          const g = cv.getContext('2d', { willReadFrequently: true }); if (!g) { resolve(src); return; }
          g.drawImage(img, 0, 0);
          const d = g.getImageData(0, 0, cv.width, cv.height); const a = d.data; const [tr, tg, tb] = hex(color);
          const REF = 205; /* typical blue level of her body */
          for (let i = 0; i < a.length; i += 4) {
            if ((a[i + 3] ?? 0) < 8) continue;
            const r = a[i] ?? 0, gg = a[i + 1] ?? 0, b = a[i + 2] ?? 0;
            const t = Math.max(0, Math.min(1, (b - Math.max(r, gg) - 45) / 70)); /* how cobalt this pixel is */
            if (t <= 0) continue;
            const sh = Math.min(1.35, b / REF);
            a[i] = r + (Math.min(255, tr * sh) - r) * t; a[i + 1] = gg + (Math.min(255, tg * sh) - gg) * t; a[i + 2] = b + (Math.min(255, tb * sh) - b) * t;
          }
          g.putImageData(d, 0, 0);
          resolve(cv.toDataURL('image/webp', 0.9));
        } catch { resolve(src); }
      };
      img.onerror = () => resolve(src);
      img.src = src;
    } catch { resolve(src); }
  });
  tintCache.set(key, p); return p;
}
/** re-renders when the 🌓 skin changes (the skin code changes classes/styles on <html>) */
export function useTsuColor(): string {
  const [c, setC] = useState(() => { try { return tsuColor(); } catch { return ''; } }); /* the right colour from the first frame */
  useEffect(() => {
    setC(tsuColor());
    const mo = new MutationObserver(() => setC(tsuColor()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    const f = () => setC(tsuColor()); window.addEventListener('ua-tsu', f);
    return () => { mo.disconnect(); window.removeEventListener('ua-tsu', f); };
  }, []);
  return c;
}
/** the picture in the skin's colour; '' while the coloured copy is being made (so the blue one never flashes first) */
function useSrc(src: string, color: string): string {
  const [s, setS] = useState(color ? '' : src);
  useEffect(() => { let on = true; if (!color) { setS(src); return; } setS(''); void tintedSrc(src, color).then(x => { if (on) setS(x); }); return () => { on = false; }; }, [src, color]);
  return s;
}

/* ---------- talking ---------- */
type TalkEv = { kind: 'start' | 'word' | 'end'; i?: number };
const subs = new Set<(e: TalkEv) => void>();
function emit(e: TalkEv) { subs.forEach(f => { try { f(e); } catch { /* ignore */ } }); }
export type TsuSayOpts = { rate?: number; onWord?: (i: number) => void; onEnd?: () => void };
let sayTok = 0;
/** Tsunagi says a line: the American voice pack (else the tablet voice), with the mouth moving on each word.
    onEnd always comes (a watchdog ends the line if the browser never reports the end). */
export function tsuSay(text: string, o: TsuSayOpts = {}) {
  const my = ++sayTok; let ended = false;
  const end = () => { if (ended) return; ended = true; if (my === sayTok) emit({ kind: 'end' }); if (o.onEnd) o.onEnd(); };
  emit({ kind: 'start' });
  const words = String(text).trim().split(/\s+/).length;
  const dog = window.setTimeout(end, 2600 + words * 520);
  speakLine(text, o.rate ?? 0.85, {
    onWord: i => { if (my !== sayTok || ended) return; emit({ kind: 'word', i }); if (o.onWord) o.onWord(i); },
    onEnd: () => { clearTimeout(dog); end(); },
  });
}
/** stop Tsunagi (and any voice) now */
export function tsuHush() { sayTok++; stopSpeech(); emit({ kind: 'end' }); }
export const tsuOff = () => typeof window !== 'undefined' && store.get<boolean>('tsu.off', false);
export function setTsuOff(v: boolean) { store.set('tsu.off', v); try { window.dispatchEvent(new Event('ua-tsu')); } catch { /* ignore */ } }

/* ---------- the character ---------- */
export function Tsunagi({ pose = 'hero', size = 160, mood = 'idle', bubble, ja, listen = true, onTap, className = '', side = 'right', always = false }: {
  pose?: TsuPose; size?: number; mood?: TsuMood; bubble?: string | undefined; ja?: string | undefined; listen?: boolean; onTap?: () => void; className?: string; side?: 'right' | 'left' | 'top'; always?: boolean;
}) {
  const P = TSU_POSES[pose] || TSU_POSES.hero;
  const color = useTsuColor();
  const base = useSrc(BASE + pose + '.webp', color);
  const mouthSrc = useSrc(BASE + pose + '-m.webp', color);
  const mouth = useRef<HTMLImageElement | null>(null);
  const [talking, setTalking] = useState(false);
  const [off, setOff] = useState(false);
  useEffect(() => { setOff(tsuOff()); const f = () => setOff(tsuOff()); window.addEventListener('ua-tsu', f); return () => window.removeEventListener('ua-tsu', f); }, []);
  /* mouth flap: a soft wobble while talking, wide open on each word start */
  useEffect(() => {
    if (!listen) return;
    let raf = 0; let on = false; let kick = 0; let t0 = 0;
    const set = (v: number) => { const m = mouth.current; if (m) m.style.transform = `scaleY(${v.toFixed(3)})`; };
    const loop = (t: number) => {
      if (!on) { set(1); return; }
      if (!t0) t0 = t;
      const k = Math.max(0, 1 - (t - kick) / 260);
      const wob = 0.5 + 0.5 * Math.abs(Math.sin((t - t0) / 72));
      set(0.32 + 0.68 * Math.max(k, wob * 0.75));
      raf = requestAnimationFrame(loop);
    };
    const f = (e: TalkEv) => {
      if (e.kind === 'start') { on = true; kick = performance.now(); setTalking(true); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
      else if (e.kind === 'word') kick = performance.now();
      else { on = false; setTalking(false); cancelAnimationFrame(raf); set(1); }
    };
    subs.add(f); return () => { subs.delete(f); cancelAnimationFrame(raf); };
  }, [listen]);
  /* 🖼️ Tsunagi and her speech bubble arrive together: nothing shows until her picture (and mouth) are ready */
  const ready = usePicsReady([base, mouthSrc]) && !!base && !!mouthSrc;
  if (off && !always) return null;
  const w = Math.round(size * P.w / P.h);
  const md = mood; /* talking only moves the mouth: switching the body animation mid-bob made her jump unevenly */
  void talking;
  return (
    <div className={'tsu tsu-' + side + ' ' + className} style={{ ['--tsu-h' as string]: size + 'px', visibility: ready ? undefined : 'hidden' }}>
      <button type="button" className={'tsu-fig tsu-' + md} style={{ width: w, height: size }} onClick={onTap} aria-label="Tsunagi" tabIndex={onTap ? 0 : -1}>
        <span className="tsu-shadow" aria-hidden="true" />
        <span className="tsu-body">
          {base && <img src={base} alt="" draggable={false} width={w} height={size} />}
          <img ref={mouth} className="tsu-mouth" src={mouthSrc || undefined} alt="" draggable={false}
            style={{ left: P.m[0] + '%', top: P.m[1] + '%', width: P.m[2] + '%', height: P.m[3] + '%' }} />
        </span>
      </button>
      {bubble && ready && <div className="tsu-bubble" role="status" aria-live="polite">{bubble}{ja && <span lang="ja">{ja}</span>}</div>}
    </div>
  );
}

/* ---------- 🏠 Home greeting ---------- */
/** the island Tsunagi's running frames (public/tsunagi/run/, approved; see its README.md) */
const ISLE_FRONT = [1, 2, 3, 4].map(i => BASE + 'run/front-' + i + '.png');
const ISLE_BACK = [1, 2, 3].map(i => BASE + 'run/back-' + i + '.png');
const DAY_POSES: TsuPose[] = ['hero', 'teacher', 'globe', 'tote', 'chalk', 'plan', 'lanyard'];
const HELLO: [string, string][] = [
  ["Hi! I'm Tsunagi. Let's learn together!", 'こんにちは！ツナギだよ。いっしょに学ぼう！'],
  ['English is fun! Pick a game and play!', '英語はたのしい！ゲームをえらんで遊ぼう！'],
  ["Let's try! Mistakes are OK!", 'やってみよう！まちがえてもだいじょうぶ！'],
  ['Listen, say it, and have fun!', '聞いて、言って、たのしもう！'],
];
export function TsunagiHello({ teacher = false }: { teacher?: boolean }) {
  const [k, setK] = useState(0); const [mood, setMood] = useState<TsuMood>('idle'); const [story, setStory] = useState(false);
  const [off, setOff] = useState(false); const clay = useClayLook();
  useEffect(() => { setOff(tsuOff()); const f = () => setOff(tsuOff()); window.addEventListener('ua-tsu', f); return () => window.removeEventListener('ua-tsu', f); }, []);
  /* 📖 Word of the Day was tapped (pages/main.tsx): her existing little cheer hop, no voice (the word is being spoken) */
  useEffect(() => { let t = 0; const f = () => { setMood('cheer'); window.clearTimeout(t); t = window.setTimeout(() => setMood('idle'), 540); }; window.addEventListener('ua-tsu-hop', f); return () => { window.removeEventListener('ua-tsu-hop', f); window.clearTimeout(t); }; }, []);
  const day = Math.floor(Date.now() / 86400000);
  const pose = DAY_POSES[day % DAY_POSES.length] || 'hero';
  const line = HELLO[k % HELLO.length] || HELLO[0]!;
  /* 🐻 a second Tsunagi lives on the ⛰️ island (Clay look with 3D): Renjith's approved running cycles (run/front-1…4,
     run/back-1…3) and the prop-free V-sign 'hero' for standing, recoloured for the town skin like the welcome Tsunagi.
     The welcome Tsunagi above stays exactly as before. The pictures are only fetched and recoloured once the 3D island is running (TsukubaStage). */
  const color = useTsuColor();
  if (off) return teacher ? <div className="u-row left"><button className="u-btn" onClick={() => setTsuOff(false)}>🐻 Show Tsunagi</button></div> : null;
  const tap = () => { const n = k + 1; setK(n); const L = HELLO[n % HELLO.length] || HELLO[0]!; setMood('cheer'); setTimeout(() => setMood('idle'), 540); tsuSay(L[0]); };
  return (
    <div className={'tsu-hello' + (clay ? ' tsu-stage' : '')}>
      {clay && <TsukubaStage tsu={{ hero: BASE + 'hero.webp', front: ISLE_FRONT, back: ISLE_BACK, color, tint: tintedSrc }} />}
      <Tsunagi pose={pose} size={150} mood={mood} bubble={line[0]} ja={line[1]} onTap={tap} />
      <div className="tsu-hello-row">
        <button className="u-btn" onClick={tap}>🔊 Talk to Tsunagi</button>
        <button className="u-btn" onClick={() => setStory(s => !s)}>{story ? '▴' : '❓'} Who is Tsunagi?</button>
        {teacher && <button className="u-btn" onClick={() => { tsuHush(); setTsuOff(true); }} title="Hide Tsunagi on this device">🙈 Hide</button>}
      </div>
      {story && <div className="tsu-story">
        <p><b>Tsunagi (ツナギ)</b> means “to connect”. She connects people with English! <span lang="ja">「つなぐ」から生まれた名前。英語で人と人をつなぐよ！</span></p>
        <p>🔤 Find the hidden <b>A-L-T</b>: her body is an <b>A</b>, her nose is an <b>L</b>, the pillar on her badge is a <b>T</b>. <span lang="ja">体が A、はなが L、バッジの柱が T！</span></p>
        <p>⛰️ Her two peaks are <b>Mount Tsukuba</b>. 👥 The three people on the pillar are the student, the JTE and the ALT, standing together. <span lang="ja">頭は筑波山。3人は生徒・JTE・ALT。</span></p>
        <p>🌏 Her badge has <b>nine scripts</b> from around the world: English, Arabic, Korean, Chinese, Greek, Russian, Spanish, Amharic and Malayalam. <span lang="ja">世界の9つの文字がかくれているよ。</span></p>
      </div>}
    </div>
  );
}

/* ---------- 🎉 a small cheer on results screens ---------- */
const CHEER_BY_STARS = ['Keep going!', 'Good try!', 'Great job!', 'Perfect!'];
const CHEER_JA = ['つぎはがんばろう！', 'いいね！', 'すごい！', 'パーフェクト！'];
export function TsunagiCheer({ stars = 2, line }: { stars?: number; line?: string }) {
  const s = Math.max(0, Math.min(3, stars | 0));
  const text = line || CHEER_BY_STARS[s] || 'Great job!';
  const pose: TsuPose = s >= 3 ? 'hero' : s === 2 ? 'chalk' : s === 1 ? 'teacher' : 'plan';
  const [mood, setMood] = useState<TsuMood>(s >= 2 ? 'cheer' : 'idle');
  useEffect(() => {
    if (tsuOff()) return;
    const t = setTimeout(() => { if (!document.querySelector('.tr-reveal')) tsuSay(text); }, 900); const t2 = setTimeout(() => setMood(s >= 3 ? 'spin' : 'idle'), 1300);
    return () => { clearTimeout(t); clearTimeout(t2); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <Tsunagi pose={pose} size={104} mood={mood} bubble={text} ja={line ? undefined : CHEER_JA[s]} className="tsu-cheerbox" onTap={() => { setMood('cheer'); setTimeout(() => setMood('idle'), 540); tsuSay(text); }} />;
}

/** lines Tsunagi says (for the voice notebook) */
export const TSU_LINES = [...HELLO.map(h => h[0]), ...CHEER_BY_STARS];
