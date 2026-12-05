/* 🏮 Sky Lantern Night (Dec 2026) — the unit game. The magic lives in engine.ts (canvas + Web Audio); this file is the
   frame around it: the unit's words, the app's American voice clips, the teacher's ⚙️ settings (kept outside the sky),
   a gentle class progress row, and full screen for the classroom TV. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from '../types';
import type { Item } from '../../lib/core';
import { store } from '../../lib/core';
import { useLocks } from '../../lib/locks';
import { sharedAudio, vpSlicePCM } from '../../lib/voicepack';
import { startSky } from './engine';

export type SkySettings = {
  words: 'unit' | 'starter' | 'free';
  phonics: boolean; japanese: boolean; ambient: boolean; volume: number;
  surprises: 'off' | 'normal' | 'often'; tv: boolean; reducedMotion: boolean; realSky: boolean;
};
export const SKY_DEFAULTS: SkySettings = { words: 'unit', phonics: false, japanese: true, ambient: true, volume: 0.9, surprises: 'normal', tv: false, reducedMotion: false, realSky: true };
const KEY = 'sky.settings.v2';   // v2 (6 Dec 2026): letter sounds now start off

/** unit words that fit on lanterns: one word, 2–5 letters, letters only (each letter is one lantern) */
export function lanternWords(pool: Item[]): [string, string][] {
  const seen = new Set<string>(), out: [string, string][] = [];
  for (const it of pool) {
    const w = String(it.w || '').trim().toLowerCase();
    if (!/^[a-z]{2,5}$/.test(w) || seen.has(w)) continue;
    seen.add(w); out.push([w, String(it.j || '').trim()]);
  }
  return out;
}

const Ico = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

export function SkyLantern({ ctx }: { ctx: GameCtx }) {
  const L = useLocks();
  const wrap = useRef<HTMLDivElement>(null), cvs = useRef<HTMLCanvasElement>(null);
  const sky = useRef<ReturnType<typeof startSky> | null>(null);
  const [st, setSt] = useState<SkySettings>(() => ({ ...SKY_DEFAULTS, ...store.get<Partial<SkySettings>>(KEY, {}) }));
  const [sound, setSound] = useState(true);
  const [made, setMade] = useState<string[]>([]);
  const [panel, setPanel] = useState(false);
  const [hint, setHint] = useState(true);
  const unitWords = useMemo(() => lanternWords(ctx.pool.length ? ctx.pool : ctx.all), [ctx.pool, ctx.all]);
  const words = st.words === 'unit' && unitWords.length >= 3 ? unitWords : undefined;   // undefined → the phonics starter list
  const save = (o: Partial<SkySettings>) => setSt(s => { const n = { ...s, ...o }; store.set(KEY, n); return n; });
  const engineOpts = () => ({ words, free: st.words === 'free', phonics: st.phonics, japanese: st.japanese, ambient: st.ambient, volume: st.volume, realSky: st.realSky,
    surprises: st.surprises, tv: ctx.tv || st.tv, reducedMotion: st.reducedMotion, sound });

  useEffect(() => {
    const c = cvs.current; if (!c) return undefined;
    const s = startSky(c, {
      ...engineOpts(),
      audio: sharedAudio() || undefined,
      getWord: async (text: string, ac: AudioContext) => {           // the unit word, from the app's own voice pack
        const r = await vpSlicePCM(text); if (!r || !r.pcm.length) return null;
        const b = ac.createBuffer(1, r.pcm.length, r.sampleRate); b.copyToChannel(r.pcm as Float32Array<ArrayBuffer>, 0); return b;
      },
      onWord: (w: string) => { setMade(m => [...m, w]); try { ctx.record(w, true); } catch { /* stats are optional */ } },
      onFirstTap: () => setHint(false),
    });
    sky.current = s;
    return () => { s.destroy(); sky.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { sky.current?.set(engineOpts()); }, [st, sound, words, ctx.tv]); // eslint-disable-line react-hooks/exhaustive-deps

  /* full screen that is really full: element full screen (iPad Safari uses the webkit name); where a tablet has none
     (iPhone), the sky covers the page instead. */
  const [pseudo, setPseudo] = useState(false);
  const full = () => {
    const el = wrap.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null; if (!el) return;
    const d = document as Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
    if (pseudo) { setPseudo(false); return; }
    if (d.fullscreenElement || d.webkitFullscreenElement) { try { if (d.exitFullscreen) void d.exitFullscreen(); else d.webkitExitFullscreen?.(); } catch { /* ignore */ } return; }
    try {
      if (el.requestFullscreen) void el.requestFullscreen({ navigationUI: 'hide' }).catch(() => setPseudo(true));
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      else setPseudo(true);
    } catch { setPseudo(true); }
  };
  /* tilt to look around (fixed 6 Dec 2026). iPad: the button asks once for motion access. Android: the button shows only
     when a tilt sensor really answers, starts ON, and says so. Every tap says what happened. */
  const [tilt, setTilt] = useState<'none' | 'ask' | 'on' | 'off'>('none');
  const [toast, setToast] = useState('');
  const say = (t: string) => { setToast(t); window.setTimeout(() => setToast(x => (x === t ? '' : x)), 3200); };
  const tiltOn = (on: boolean, msg?: string) => { setTilt(on ? 'on' : 'off'); sky.current?.set({ tilt: on }); if (msg) say(msg); };
  useEffect(() => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window) || !(navigator.maxTouchPoints > 0)) return undefined;
    const DOE = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof DOE.requestPermission === 'function') { setTilt('ask'); return undefined; }
    const probe = (e: DeviceOrientationEvent) => { if (e.gamma != null) { window.removeEventListener('deviceorientation', probe); tiltOn(true, 'Tilt the tablet to look around 🌌'); } };
    window.addEventListener('deviceorientation', probe);
    return () => window.removeEventListener('deviceorientation', probe);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const askTilt = async () => {
    if (tilt === 'on') { tiltOn(false, 'Tilt is off'); return; }
    if (tilt === 'off') { tiltOn(true, 'Tilt the tablet to look around 🌌'); return; }
    const DOE = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    try {
      const r = DOE.requestPermission ? await DOE.requestPermission() : 'granted';
      if (r === 'granted') tiltOn(true, 'Tilt the tablet to look around 🌌');
      else say('Motion access is off. iPad: Settings → Apps → Safari → Motion & Orientation Access');
    } catch { say('This tablet did not allow motion access.'); }
  };
  /* 🌆 dusk and dawn: entering dims the whole hub like a cinema (and turns Safari's bar to night); leaving brings a short dawn */
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null, was = meta?.content;
    const m = meta || Object.assign(document.createElement('meta'), { name: 'theme-color' }); if (!meta) document.head.appendChild(m); m.content = '#0a0922';
    const veil = document.createElement('div'); veil.className = 'sky-veil'; document.body.appendChild(veil);
    document.documentElement.classList.add('sky-night');
    requestAnimationFrame(() => veil.classList.add('on'));
    return () => {
      document.documentElement.classList.remove('sky-night');
      if (meta && was != null) meta.content = was; else if (!meta) m.remove();
      veil.classList.remove('on'); veil.classList.add('dawn');                 // the night lifts like morning
      window.setTimeout(() => veil.remove(), 1700);
    };
  }, []);
  const listName = st.words === 'free' ? 'Free play: lanterns and music' : words ? `This unit: ${words.map(w => w[0]).join(', ')}` : 'Phonics starter words (cat, dog, sun, pig, hat …)';

  return (
    <div className={`sky-wrap${ctx.tv || st.tv ? ' is-tv' : ''}${pseudo ? ' is-pseudo' : ''}`} ref={wrap} data-testid="sky-lantern">
      <style>{CSS}</style>
      <canvas ref={cvs} className="sky-cv" role="img" aria-label="A starry night sky over Tsukuba. Tap anywhere to release a glowing paper lantern with a letter on it." />
      <div className="sky-ctrl">
        <button type="button" aria-pressed={sound} aria-label="Sound" title="Sound" onClick={() => setSound(v => !v)}>
          <Ico d={sound ? 'M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12' : 'M4 9h4l5-4v14l-5-4H4zM17 9l5 6M22 9l-5 6'} />
        </button>
        {tilt !== 'none' && <button type="button" aria-pressed={tilt === 'on'} aria-label="Tilt to look around" title="Tilt to look around" className={tilt === 'ask' ? 'sky-ask' : tilt === 'on' ? 'sky-on' : ''} onClick={() => void askTilt()}>
          <Ico d="M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2M3 9a9 9 0 0 0 0 6M21 9a9 9 0 0 1 0 6" />
        </button>}
        <button type="button" aria-label="Full screen" title="Full screen" onClick={full}><Ico d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></button>
        {L.teacher && <button type="button" aria-label="Teacher settings" title="Teacher settings" aria-expanded={panel} data-testid="sky-gear" onClick={() => setPanel(v => !v)}>
          <Ico d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 7.3 19l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 5 7.3l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 2.7-1.1V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z" />
        </button>}
      </div>
      {toast && <p className="sky-toast" role="status">{toast}</p>}
      {hint && <p className="sky-hint">Tap the night sky. Lanterns that belong together will find each other.<span lang="ja">そらを タップしてね。なかまの ちょうちんが あつまるよ</span></p>}
      {made.length > 0 && <div className="sky-made" aria-label={`Words made: ${made.join(', ')}`} title={made.join(', ')}>
        {made.slice(-12).map((w, i) => <i key={i + w} className="sky-dot" />)}{made.length > 12 && <b>+{made.length - 12}</b>}
      </div>}
      {panel && L.teacher && <div className="sky-panel" role="dialog" aria-label="Sky Lantern Night settings" data-testid="sky-panel">
        <h3>🏮 Sky Lantern Night · Teacher</h3>
        <fieldset><legend>Words</legend>
          <label><input type="radio" name="skyw" checked={st.words === 'unit'} onChange={() => save({ words: 'unit' })} /><span>This unit’s words {unitWords.length < 3 && <em>(only {unitWords.length} short words here: the starter list is used)</em>}</span></label>
          <label><input type="radio" name="skyw" checked={st.words === 'starter'} onChange={() => save({ words: 'starter' })} /><span>Phonics starter words (cat, dog, sun …)</span></label>
          <label><input type="radio" name="skyw" checked={st.words === 'free'} onChange={() => save({ words: 'free' })} /><span>Free play: lanterns and music, no letters</span></label>
          <p className="sky-note">{listName}</p>
        </fieldset>
        <label className="sky-row"><input type="checkbox" checked={st.phonics} onChange={e => save({ phonics: e.target.checked })} /><span>Letter sounds first: /h/ … /æ/ … /t/ … hat! <small>(words that sound out simply; others are said whole)</small></span></label>
        <label className="sky-row"><input type="checkbox" checked={st.japanese} onChange={e => save({ japanese: e.target.checked })} /><span>Show the Japanese meaning</span></label>
        <label className="sky-row"><input type="checkbox" checked={st.ambient} onChange={e => save({ ambient: e.target.checked })} /><span>Night sounds (crickets, breeze) <small>off = quiet classroom</small></span></label>
        <label className="sky-row">Volume <input type="range" min={0.2} max={1} step={0.05} value={st.volume} onChange={e => save({ volume: +e.target.value })} /></label>
        <label className="sky-row">Surprises <select value={st.surprises} onChange={e => save({ surprises: e.target.value as SkySettings['surprises'] })}>
          <option value="off">Off</option><option value="normal">Normal</option><option value="often">Often</option></select></label>
        <p className="sky-note">Normal: Tsunagi visits every 3 words, fireworks every 5. Often: twice as many.</p>
        <label className="sky-row"><input type="checkbox" checked={st.realSky} onChange={e => save({ realSky: e.target.checked })} /><span>Tonight’s real sky over Tsukuba <small>(the stars and the Milky Way at 8 pm facing Mt. Tsukuba, and tonight’s Moon on its real side and height. Milky Way from ESA’s Gaia DR3 survey, ESA/Gaia/DPAC; stars from d3-celestial)</small></span></label>
        <label className="sky-row"><input type="checkbox" checked={st.tv} onChange={e => save({ tv: e.target.checked })} /><span>TV mode: bigger lanterns and words</span></label>
        <label className="sky-row"><input type="checkbox" checked={st.reducedMotion} onChange={e => save({ reducedMotion: e.target.checked })} /><span>Calmer motion (no twinkling, shooting stars or moon)</span></label>
        <p className="sky-note">Long-press the sky for a wish lantern with a whole word. Every finger works at once on the TV.</p>
        <button type="button" className="u-btn" onClick={() => setPanel(false)}>Done</button>
      </div>}
    </div>
  );
}

const CSS = `
.sky-wrap{ position:relative; width:100%; height:clamp(420px, 78vh, 1000px); border-radius:18px; overflow:hidden; background:#0a0922; touch-action:none; user-select:none; -webkit-user-select:none; }
.sky-wrap:fullscreen, .sky-wrap:-webkit-full-screen{ width:100vw !important; max-width:none; height:100vh; height:100dvh; border-radius:0; background:#0a0922; margin:0; }
.sky-wrap::backdrop{ background:#0a0922; }
.sky-wrap.is-pseudo{ position:fixed; inset:0; z-index:2147483000; width:100vw; height:100vh; height:100dvh; border-radius:0; }
.sky-wrap:fullscreen .sky-ctrl, .sky-wrap:-webkit-full-screen .sky-ctrl, .sky-wrap.is-pseudo .sky-ctrl{ top:max(10px, env(safe-area-inset-top)); right:max(10px, env(safe-area-inset-right)); }
.sky-ctrl button.sky-ask{ animation:skyAsk 2.4s ease-in-out 3; opacity:.9; }
.sky-ctrl button.sky-on{ opacity:1; background:rgba(243,227,195,.28); box-shadow:0 0 0 2px rgba(243,227,195,.55); }
.sky-toast{ position:absolute; left:50%; top:62px; transform:translateX(-50%); z-index:3; margin:0; max-width:min(90%, 520px); padding:8px 16px; border-radius:16px; background:rgba(10,8,30,.78); color:#f3e3c3; font-size:14.5px; text-align:center; pointer-events:none; animation:skyHint .3s ease both; }
@keyframes skyAsk{ 50%{ box-shadow:0 0 0 6px rgba(243,227,195,.25); } }
/* 🌆 the hub dims like a cinema while the sky is open; leaving, a short dawn */
html.sky-night, html.sky-night body{ background:#0a0922 !important; }
.sky-veil{ position:fixed; inset:0; z-index:5; pointer-events:none; opacity:0; transition:opacity 2s ease; background:radial-gradient(120% 90% at 50% 100%, #1d1640 0%, #0a0922 60%, #06051a 100%); }
.sky-veil.on{ opacity:.86; }
.sky-veil.dawn{ opacity:0; transition:opacity 1.6s ease; background:linear-gradient(180deg, #8fb2e6 0%, #f7c6a3 70%, #ffe6c4 100%); }
.sky-wrap{ z-index:6; }
html.sky-night .u-top, html.sky-night .u-gamebar{ position:relative; z-index:6; opacity:.5; transition:opacity .6s; }
html.sky-night .u-top:hover, html.sky-night .u-gamebar:hover, html.sky-night .u-top:focus-within, html.sky-night .u-gamebar:focus-within{ opacity:1; }
.sky-cv{ position:absolute; inset:0; width:100%; height:100%; display:block; cursor:pointer; touch-action:none; }
.sky-ctrl{ position:absolute; top:10px; right:10px; display:flex; gap:8px; z-index:2; }
.sky-ctrl button{ width:44px; height:44px; border-radius:50%; border:1px solid rgba(243,227,195,.2); background:rgba(20,16,52,.4); color:#f3e3c3; display:grid; place-items:center; padding:0; cursor:pointer; opacity:.6; }
.sky-ctrl button:hover, .sky-ctrl button:focus-visible{ opacity:1; outline:none; box-shadow:0 0 0 2px rgba(243,227,195,.5); }
.sky-ctrl svg{ width:20px; height:20px; fill:none; stroke:currentColor; stroke-width:1.6; stroke-linecap:round; stroke-linejoin:round; }
.sky-hint{ position:absolute; left:50%; bottom:14px; transform:translateX(-50%); width:max-content; max-width:min(92%, 560px); margin:0; padding:8px 16px; border-radius:18px; background:rgba(10,8,30,.6); color:#f3e3c3; text-align:center; font-size:15px; line-height:1.4; pointer-events:none; animation:skyHint 1.2s ease 1.5s both; }
.sky-hint span{ display:block; font-size:12.5px; opacity:.8; }
@keyframes skyHint{ from{ opacity:0 } to{ opacity:.85 } }
.sky-made{ position:absolute; left:14px; bottom:12px; display:flex; gap:5px; align-items:center; z-index:1; pointer-events:none; color:#f3e3c3; font-size:13px; }
.sky-dot{ width:9px; height:12px; border-radius:4px 4px 5px 5px; background:radial-gradient(circle at 50% 60%, #fff3c4, #f2a64a 70%); box-shadow:0 0 8px rgba(255,180,90,.8); }
.is-tv .sky-dot{ width:13px; height:17px; }
.sky-panel{ position:absolute; top:62px; right:10px; z-index:3; width:min(380px, calc(100% - 20px)); max-height:calc(100% - 74px); overflow:auto; padding:14px 16px; border-radius:16px; background:var(--u-card, #fff); color:var(--u-ink, #16203f); box-shadow:0 10px 40px rgba(0,0,0,.45); text-align:left; font-size:14.5px; }
.sky-panel h3{ margin:0 0 8px; font-size:16px; }
.sky-panel fieldset{ border:1px solid var(--u-line, #d8dbe6); border-radius:12px; margin:0 0 8px; padding:6px 10px 8px; }
.sky-panel legend{ font-weight:700; padding:0 4px; }
.sky-panel label{ display:flex; gap:10px; align-items:flex-start; flex-wrap:nowrap; margin:8px 0; line-height:1.35; }
.sky-panel label > input[type=checkbox], .sky-panel label > input[type=radio]{ flex:none; width:20px; height:20px; margin:1px 0 0; }
.sky-panel label > span{ flex:1 1 auto; min-width:0; }
.sky-panel label > input[type=range], .sky-panel label > select{ flex:1 1 auto; min-width:0; }
.sky-panel label.sky-row:has(select), .sky-panel label.sky-row:has(input[type=range]){ align-items:center; }
.sky-panel small, .sky-panel em{ opacity:.7; font-size:12.5px; }
.sky-note{ margin:4px 0 8px; font-size:12.5px; opacity:.75; }
.sky-panel select{ font:inherit; max-width:100%; }
@media (prefers-reduced-motion: reduce){ .sky-hint{ animation:none; opacity:.85; } .sky-veil{ transition:none; } }
`;
