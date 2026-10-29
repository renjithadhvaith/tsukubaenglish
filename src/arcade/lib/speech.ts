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
export function say(text: string, rate = 0.85) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(speakable(text));
    u.lang = 'en-US'; u.rate = rate; if (voice) u.voice = voice;
    window.speechSynthesis.speak(u);
  } catch { /* ignore */ }
}
export function stopSpeech() { try { window.speechSynthesis.cancel(); } catch { /* ignore */ } }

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
