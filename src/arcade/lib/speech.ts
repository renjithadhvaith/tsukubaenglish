import { vpPlay, vpStop } from './voicepack';
let enabled = true;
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
/** The tablet's own voice. With handlers it also reports each word (for Read Along). */
function tts(text: string, rate: number, h?: LineHandlers) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) { if (h && h.onEnd) h.onEnd(); return; }
  try {
    window.speechSynthesis.cancel();
    const sp = speakable(text);
    const u = new SpeechSynthesisUtterance(sp);
    u.lang = 'en-US'; u.rate = rate; if (voice) u.voice = voice;
    if (h) {
      const starts: number[] = []; const re = /\S+/g; let m: RegExpExecArray | null;
      while ((m = re.exec(sp))) starts.push(m.index);
      let timers: number[] = []; let heard = false; let last = -1;
      const word = (i: number) => { if (i !== last && i >= 0 && h.onWord) { last = i; h.onWord(i); } };
      u.onstart = () => {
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
      const done = () => { timers.forEach(t => clearTimeout(t)); timers = []; if (h.onEnd) h.onEnd(); };
      u.onend = done; u.onerror = done;
    }
    window.speechSynthesis.speak(u);
  } catch { if (h && h.onEnd) h.onEnd(); }
}
/** Speak a line: the natural voice pack if it has this line, otherwise the tablet voice. */
export function speakLine(text: string, rate = 0.85, h?: LineHandlers) {
  if (!enabled || typeof window === 'undefined') { if (h && h.onEnd) h.onEnd(); return; }
  stopSpeech();
  const handlers = { onFail: () => tts(text, rate, h), ...(h && h.onWord ? { onWord: h.onWord } : {}), ...(h && h.onEnd ? { onEnd: h.onEnd } : {}) };
  if (!vpPlay(text, rate, handlers)) tts(text, rate, h);
}
export function say(text: string, rate = 0.85) { speakLine(text, rate); }
export function stopSpeech() { vpStop(); try { window.speechSynthesis.cancel(); } catch { /* ignore */ } }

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
