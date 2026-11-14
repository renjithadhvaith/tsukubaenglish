import { vpHas, vpPlay, vpStop, vpWords } from './voicepack';
import { toPlainSpeech } from './pronounce';
let enabled = true;
let rateScale = 1; /* 🎛️ teacher knob: 0.8 slow · 1 normal · 1.15 fast */
export function setRateScale(v: number) { rateScale = Math.max(0.6, Math.min(1.4, v || 1)); }
let voice: SpeechSynthesisVoice | null = null;
export function setSpeechEnabled(v: boolean) { enabled = v; if (!v) stopSpeech(); }
function pickVoice() {
  try {
    const vs = window.speechSynthesis.getVoices();
    voice = vs.find(v => /^en[-_]US/i.test(v.lang) && /samantha|zira|google|female|aria|jenny/i.test(v.name))
      || vs.find(v => /^en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  } catch { /* no voices */ }
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = pickVoice; pickVoice();
  /* Coming back from another app or tab: the browser leaves its speech engine paused or stuck, and on some
     tablets the old voice object stops working. Wake the engine and pick the voice again. */
  const wake = () => { try { const ss = window.speechSynthesis; ss.cancel(); ss.resume(); pickVoice(); } catch { /* ignore */ } };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') wake(); else stopSpeech(); });
  window.addEventListener('pageshow', wake);
  window.addEventListener('focus', () => { try { if (window.speechSynthesis.paused) window.speechSynthesis.resume(); } catch { /* ignore */ } });
}
/** is the chosen voice still one the browser offers? (after an app switch it can be a dead object) */
function voiceAlive(): boolean {
  if (!voice) return true;
  try { const vs = window.speechSynthesis.getVoices(); return !vs.length || vs.some(v => v === voice || (v.name === voice!.name && v.lang === voice!.lang && v.voiceURI === voice!.voiceURI)); } catch { return false; }
}
/* keep the utterance alive: some browsers garbage-collect it and then never send "end" */
let live: SpeechSynthesisUtterance | null = null;
/** blanks (___) must not be read out as "underscore underscore underscore": they become a short pause (a comma) */
export function speakable(text: string): string {
  return String(text == null ? '' : text).replace(/[_＿]+/g, '§')
    .replace(/\s*§\s*(?=[.?!,;:]|$)/g, '') /* blank before a full stop or at the end: nothing */
    .replace(/(^|[.?!]\s*)§\s*/g, '$1') /* blank at the start or after a sentence: nothing */
    .replace(/\s*§\s*/g, ', ') /* blank in the middle: a short pause */
    .replace(/\s{2,}/g, ' ').trim();
}
export type LineHandlers = { onWord?: (i: number) => void; onEnd?: () => void };
/** The tablet's own voice. With handlers it also reports each word (for Read Along). */
function tts(text: string, rate: number, h?: LineHandlers, retry = true) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) { if (h && h.onEnd) h.onEnd(); return; }
  try {
    const ss = window.speechSynthesis;
    const stuck = ss.speaking || ss.pending;
    ss.cancel();
    if (ss.paused) ss.resume();
    if (!voiceAlive()) { voice = null; pickVoice(); }
    const sp = speakable(toPlainSpeech(text)); /* Mt. → Mount, MEOW → Meow (same word count, so highlighting still lines up) */
    const u = new SpeechSynthesisUtterance(sp);
    u.lang = 'en-US'; u.rate = rate; if (voice) u.voice = voice;
    let started = false; let finished = false;
    const starts: number[] = []; const re = /\S+/g; let m: RegExpExecArray | null;
    while ((m = re.exec(sp))) starts.push(m.index);
    let timers: number[] = []; let heard = false; let last = -1;
    const word = (i: number) => { if (h && i !== last && i >= 0 && h.onWord) { last = i; h.onWord(i); } };
    u.onstart = () => {
      started = true;
      if (!h || !h.onWord) return;
      /* estimate first; real word events (if this voice sends them) take over */
      const per = 60000 / (150 * Math.max(0.3, rate));
      starts.forEach((_s, i) => { timers.push(window.setTimeout(() => { if (!heard) word(i); }, i * per)); });
    };
    u.onboundary = (e: SpeechSynthesisEvent) => {
      if (e.name && e.name !== 'word') return;
      heard = true; timers.forEach(t => clearTimeout(t)); timers = [];
      let i = 0; while (i + 1 < starts.length && (starts[i + 1] ?? 0) <= e.charIndex) i++;
      word(i);
    };
    const done = () => { if (finished) return; finished = true; if (live === u) live = null; timers.forEach(t => clearTimeout(t)); timers = []; if (h && h.onEnd) h.onEnd(); };
    u.onend = done; u.onerror = done;
    live = u;
    const go = () => { try { if (live === u) ss.speak(u); } catch { done(); } };
    /* right after cancel() a stuck engine can drop the next line: give it a moment */
    if (stuck) window.setTimeout(go, 80); else go();
    /* watchdog: nothing started? wake the engine and try once more with a fresh voice */
    window.setTimeout(() => {
      if (started || finished || live !== u) return;
      if (retry) { live = null; try { ss.cancel(); ss.resume(); } catch { /* ignore */ } voice = null; pickVoice(); tts(text, rate, h, false); }
      else done();
    }, 1800);
  } catch { if (h && h.onEnd) h.onEnd(); }
}
/** 🎵 tell the game music a word is coming, so it ducks for about this long (gamemusic.tsx listens) */
function tellMusic(text: string) {
  try {
    const words = String(text).trim().split(/\s+/).filter(Boolean).length;
    window.dispatchEvent(new CustomEvent('ua-speech', { detail: { sec: Math.min(5, 0.8 + words * 0.38) } }));
  } catch { /* fine */ }
}
/** Speak a line: the natural voice pack if it has this line, otherwise the tablet voice. */
export function speakLine(text: string, rate0 = 0.85, h?: LineHandlers) {
  if (!enabled || typeof window === 'undefined') { if (h && h.onEnd) h.onEnd(); return; }
  const rate = rate0 * rateScale;
  stopSpeech();
  tellMusic(text);
  const handlers = { onFail: () => tts(text, rate, h), ...(h && h.onWord ? { onWord: h.onWord } : {}), ...(h && h.onEnd ? { onEnd: h.onEnd } : {}) };
  if (!vpPlay(text, rate, handlers)) tts(text, rate, h);
}
export function say(text: string, rate = 0.85) { speakLine(text, rate); }
/** 🎙️ Pack-only speech (2026-11, island Tsunagi): plays the American voice pack clip when one exists for exactly this
    text, and NEVER falls back to the tablet voice. With no clip (or voice off, 🤖 Tablet chosen, pack still loading,
    clip failed) nothing is heard: the caller shows the words, and onEnd comes after a reading time instead.
    onEnd always comes exactly once (a watchdog ends a clip that never reports its end). Returns cancel(): stop now,
    and onEnd will not come. Existing callers of speakLine are unchanged. */
export function sayPackOnly(text: string, onEnd: () => void, rate = 0.85): () => void {
  stopSpeech();
  const words = String(text).trim().split(/\s+/).filter(Boolean).length;
  const readMs = 1200 + 350 * words; /* time to read the caption when there is no sound */
  let done = false, timer = 0;
  const finish = () => { if (done) return; done = true; clearTimeout(timer); onEnd(); };
  const wait = (ms: number) => { clearTimeout(timer); timer = window.setTimeout(finish, ms); };
  if (typeof window === 'undefined') { onEnd(); return () => { /* nothing */ }; }
  if (enabled && vpHas(text)) {
    tellMusic(text);
    /* watchdog: a clip that never reports its end (e.g. another sound stopped it). Its length comes from the pack's own
       word timings; ×1.6 leaves room for the slowest speaking speed, so a clip that is playing is never cut short. */
    const ws = vpWords(text), clipMs = ws && ws.length ? ws[ws.length - 1]!.e : readMs;
    wait(Math.max(readMs, clipMs * 1.6) + 600);
    const ok = vpPlay(text, rate * rateScale, { onEnd: finish, onFail: () => wait(readMs) });
    if (!ok) wait(readMs);
  } else wait(readMs);
  return () => { if (done) return; done = true; clearTimeout(timer); vpStop(); };
}
export function stopSpeech() { vpStop(); live = null; try { window.speechSynthesis.cancel(); } catch { /* ignore */ } }

export function canRecognize(): boolean {
  const w: any = typeof window !== 'undefined' ? window : {};
  return !!(w.SpeechRecognition || w.webkitSpeechRecognition);
}
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
/** Listen once and resolve 'ok' if the target appears in any alternative. */
export function recognize(target: string): Promise<'ok' | 'no' | 'error'> {
  return new Promise(resolve => {
    try {
      const w: any = window; const R = w.SpeechRecognition || w.webkitSpeechRecognition;
      if (!R) { resolve('error'); return; }
      const r = new R(); r.lang = 'en-US'; r.maxAlternatives = 5; r.interimResults = false;
      let done = false;
      r.onresult = (e: any) => {
        done = true; const t = norm(target); let ok = false;
        for (let i = 0; i < e.results[0].length; i++) { if ((' ' + norm(e.results[0][i].transcript) + ' ').includes(' ' + t + ' ')) ok = true; }
        resolve(ok ? 'ok' : 'no');
      };
      r.onerror = () => { if (!done) { done = true; resolve('error'); } };
      r.onend = () => { if (!done) { done = true; resolve('no'); } };
      r.start();
    } catch { resolve('error'); }
  });
}
