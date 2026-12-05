import { PRONUNCIATION_RATE, vpBusy, vpHas, vpPlay, vpStop, vpWords, WAIT_MS } from './voicepack';
import { toPlainSpeech } from './pronounce';

export { PRONUNCIATION_RATE };

let enabled = true;
/** Guard: pronunciation speed is locked to 1.0 globally and cannot be changed by settings or callers. */
export function setRateScale(_v: number): number {
  return PRONUNCIATION_RATE;
}
export function getRateScale(): number {
  return PRONUNCIATION_RATE;
}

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
  const wake = () => { try { const ss = window.speechSynthesis; if (ss.paused) ss.resume(); pickVoice(); } catch { /* ignore */ } };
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
let activeText: string | null = null;
let queued: { text: string; h?: LineHandlers } | null = null;
let speakBusy = false;

/** True while a Kokoro clip or tablet utterance is currently speaking. */
export function isSpeaking(): boolean {
  try {
    if (speakBusy || vpBusy() || live) return true;
    return typeof window !== 'undefined' && 'speechSynthesis' in window && !!(window.speechSynthesis.speaking || window.speechSynthesis.pending);
  } catch {
    return false;
  }
}

/** blanks (___) must not be read out as "underscore underscore underscore": they become a short pause (a comma) */
export function speakable(text: string): string {
  return String(text == null ? '' : text).replace(/[_＿]+/g, '§')
    .replace(/\s*§\s*(?=[.?!,;:]|$)/g, '') /* blank before a full stop or at the end: nothing */
    .replace(/(^|[.?!]\s*)§\s*/g, '$1') /* blank at the start or after a sentence: nothing */
    .replace(/\s*§\s*/g, ', ') /* blank in the middle: a short pause */
    .replace(/\s{2,}/g, ' ').trim();
}
export type LineHandlers = { onWord?: (i: number) => void; onEnd?: () => void };

/** The tablet's own voice, locked to rate 1.0. With handlers it also reports each word (for Read Along). */
function tts(text: string, h?: LineHandlers, retry = true) {
  if (
    typeof window === 'undefined' ||
    !('speechSynthesis' in window) ||
    typeof SpeechSynthesisUtterance === 'undefined'
  ) {
    if (h && h.onEnd) h.onEnd();
    return;
  }
  try {
    const ss = window.speechSynthesis;
    if (ss.paused) ss.resume();
    if (!voiceAlive()) { voice = null; pickVoice(); }
    const sp = speakable(toPlainSpeech(text)); /* Mt. → Mount, MEOW → Meow (same word count, so highlighting still lines up) */
    const u = new SpeechSynthesisUtterance(sp);
    u.lang = 'en-US';
    u.rate = PRONUNCIATION_RATE; /* Locked 1.0 */
    if (voice) u.voice = voice;
    let started = false; let finished = false;
    const starts: number[] = []; const re = /\S+/g; let m: RegExpExecArray | null;
    while ((m = re.exec(sp))) starts.push(m.index);
    let timers: number[] = []; let heard = false; let last = -1;
    const word = (i: number) => { if (h && i !== last && i >= 0 && h.onWord) { last = i; h.onWord(i); } };
    u.onstart = () => {
      started = true;
      if (!h || !h.onWord) return;
      const per = 60000 / (150 * PRONUNCIATION_RATE);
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
    try { ss.speak(u); } catch { done(); return; }
    /* watchdog: nothing started? wake the engine and try once more with a fresh voice */
    window.setTimeout(() => {
      if (started || finished || live !== u) return;
      if (retry) { live = null; try { ss.cancel(); ss.resume(); } catch { /* ignore */ } voice = null; pickVoice(); tts(text, h, false); }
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

function drainQueue() {
  if (!queued) return;
  const next = queued;
  queued = null;
  startSpeak(next.text, next.h);
}

function startSpeak(text: string, h?: LineHandlers) {
  const normText = String(text || '').trim().toLowerCase();
  speakBusy = true;
  activeText = normText;
  tellMusic(text);
  let ended = false;
  let guardTimer = 0;
  const onDone = () => {
    if (ended) return;
    ended = true;
    clearTimeout(guardTimer);
    speakBusy = false;
    activeText = null;
    try { h?.onEnd?.(); } finally { drainQueue(); }
  };
  const words = String(text).trim().split(/\s+/).filter(Boolean).length;
  guardTimer = window.setTimeout(onDone, Math.max(WAIT_MS + 1500, 1200 + words * 450));   // long enough for a slow pack (iPad)
  const handlers = {
    onFail: () => tts(text, { ...(h?.onWord ? { onWord: h.onWord } : {}), onEnd: onDone }),
    ...(h && h.onWord ? { onWord: h.onWord } : {}),
    onEnd: onDone,
  };
  if (!vpPlay(text, PRONUNCIATION_RATE, handlers)) {
    tts(text, { ...(h?.onWord ? { onWord: h.onWord } : {}), onEnd: onDone });
  }
}

/** Speak a line at locked rate 1.0: American Kokoro pack if available, else tablet voice.
    Pronunciation is NEVER interrupted mid-word: if already speaking, the latest line queues cleanly after onEnd. */
export function speakLine(text: string, _rate0: number = PRONUNCIATION_RATE, h?: LineHandlers) {
  if (!enabled || typeof window === 'undefined') { if (h && h.onEnd) h.onEnd(); return; }
  const clean = String(text || '').trim();
  if (!clean) { if (h && h.onEnd) h.onEnd(); return; }
  if (isSpeaking()) {
    /* Duplicate tap on the exact word already playing: let it finish undisturbed */
    if (activeText === clean.toLowerCase() && !h?.onEnd && !h?.onWord) return;
    if (queued?.h?.onEnd) {
      try { queued.h.onEnd(); } catch { /* ignore */ }
    }
    queued = h ? { text: clean, h } : { text: clean };
    return;
  }
  startSpeak(clean, h);
}

export function say(text: string, _rate: number = PRONUNCIATION_RATE) {
  speakLine(text, PRONUNCIATION_RATE);
}

/** 🎙️ Pack-only speech (island Tsunagi & Hidden English): plays the American Kokoro clip at locked rate 1.0 when one
    exists, NEVER falls back to tablet TTS, and NEVER chops an in-progress pronunciation mid-word. */
export function sayPackOnly(text: string, onEnd: () => void, _rate: number = PRONUNCIATION_RATE): () => void {
  const words = String(text).trim().split(/\s+/).filter(Boolean).length;
  const readMs = 1200 + 350 * words;
  let done = false, timer = 0, waitTimer = 0, startedClip = false;
  const finish = () => { if (done) return; done = true; clearTimeout(timer); clearTimeout(waitTimer); onEnd(); };
  const wait = (ms: number) => { clearTimeout(timer); timer = window.setTimeout(finish, ms); };
  if (typeof window === 'undefined') { onEnd(); return () => { /* nothing */ }; }

  const launch = () => {
    if (done) return;
    if (enabled && vpHas(text)) {
      tellMusic(text);
      const ws = vpWords(text), clipMs = ws && ws.length ? ws[ws.length - 1]!.e : readMs;
      wait(Math.max(readMs, clipMs * 1.4) + 600);
      startedClip = vpPlay(text, PRONUNCIATION_RATE, { onEnd: finish, onFail: () => wait(readMs) });
      if (!startedClip) wait(readMs);
    } else {
      wait(readMs);
    }
  };

  if (isSpeaking() && enabled && vpHas(text)) {
    let waited = 0;
    const poll = () => {
      if (done) return;
      if (!isSpeaking() || waited >= 2400) { launch(); return; }
      waited += 80;
      waitTimer = window.setTimeout(poll, 80);
    };
    waitTimer = window.setTimeout(poll, 80);
  } else {
    launch();
  }

  return () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    clearTimeout(waitTimer);
    if (startedClip) vpStop();
  };
}

export function stopSpeech() {
  queued = null;
  speakBusy = false;
  activeText = null;
  vpStop();
  live = null;
  try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
}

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
