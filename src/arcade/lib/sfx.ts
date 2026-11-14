import { sharedAudio } from './voicepack';
import { setCritterVolume, playCritter } from './critters';
let ctx: AudioContext | null = null;
let vol = 0.7;
export function setSfxVolume(v: number) { vol = v; setCritterVolume(v); }
function ac(): AudioContext | null {
  try {
    if (!ctx) ctx = sharedAudio(); /* v30: the same audio engine as the American voice (two engines made old tablets stutter) */
    if (!ctx) { const C: any = (window as any).AudioContext || (window as any).webkitAudioContext; if (!C) return null; ctx = new C(); }
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => { /* needs a tap */ }); /* iPad after an app switch: "interrupted" */
    return ctx;
  } catch { return null; }
}
function tone(freq: number, dur: number, type: OscillatorType = 'sine', gain = 0.2, when = 0, slideTo?: number) {
  const a = ac(); if (!a || vol <= 0) return;
  const t = a.currentTime + when;
  const o = a.createOscillator(); const g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain * vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur: number, gain = 0.2, when = 0, hp = 1000) {
  const a = ac(); if (!a || vol <= 0) return;
  const t = a.currentTime + when;
  const buf = a.createBuffer(1, Math.max(1, Math.floor(a.sampleRate * dur)), a.sampleRate);
  const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(); s.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
  const g = a.createGain(); g.gain.setValueAtTime(gain * vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(a.destination); s.start(t);
}
/* the old computer-made frog / cat are kept as a fallback when the real-sounding clip cannot load */
const croakSynth = () => { for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) tone(k % 2 ? 190 : 150, 0.03, 'sawtooth', 0.14, r * 0.24 + k * 0.032, 110); };
const meowSynth = () => { tone(600, 0.14, 'sawtooth', 0.07, 0, 950); tone(950, 0.32, 'sawtooth', 0.07, 0.12, 520); tone(1200, 0.14, 'triangle', 0.12, 0, 1900); tone(1900, 0.32, 'triangle', 0.1, 0.12, 1000); };
export const sfx = {
  good() { tone(880, 0.12, 'triangle', 0.25); tone(1320, 0.18, 'triangle', 0.2, 0.09); },
  bad() { tone(260, 0.22, 'sine', 0.22, 0, 160); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.22, i * 0.12)); },
  tick() { tone(1400, 0.03, 'square', 0.06); },
  /** 🔈 a soft key press (lib/tactile.ts): a quiet low "tok", 45 ms */
  press() { tone(520, 0.045, 'sine', 0.07, 0, 330); noise(0.02, 0.025, 0, 2500); },
  pop() { noise(0.12, 0.35, 0, 600); tone(500, 0.08, 'square', 0.12, 0, 120); },
  boom() { noise(0.6, 0.5, 0, 80); tone(90, 0.5, 'sine', 0.5, 0, 30); },
  kick() { tone(130, 0.16, 'sine', 0.7, 0, 45); },
  hat() { noise(0.04, 0.15, 0, 7000); },
  flip() { tone(600, 0.05, 'triangle', 0.12, 0, 900); },
  coin() { tone(988, 0.08, 'square', 0.12); tone(1319, 0.2, 'square', 0.12, 0.08); },
  /* 🐸 Lily Leap: a frog "ribbit" (two short croaks), a splash, and a soft rain loop */
  croak() { void playCritter('frog').then(ok => { if (!ok) croakSynth(); }); },
  splash() { noise(0.4, 0.35, 0, 350); tone(420, 0.18, 'sine', 0.14, 0, 110); },
  rain(): () => void { // returns stop()
    const a = ac(); if (!a || vol <= 0) return () => {};
    try {
      const buf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = a.createBufferSource(); src.buffer = buf; src.loop = true;
      const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400;
      const g = a.createGain(); g.gain.value = 0.05 * vol; src.connect(f); f.connect(g); g.connect(a.destination); src.start();
      return () => { try { g.gain.setTargetAtTime(0.0001, a.currentTime, 0.15); setTimeout(() => { try { src.stop(); } catch { /* ignore */ } }, 400); } catch { /* ignore */ } };
    } catch { return () => {}; }
  },
  roll(sec = 1.2) { const n = Math.floor(sec / 0.06); for (let i = 0; i < n; i++) noise(0.04, 0.12 + i / n * 0.2, i * 0.06, 300); },
  whoosh() { noise(0.3, 0.2, 0, 2000); },
  boing() { tone(300, 0.3, 'sine', 0.25, 0, 900); },
  /* 🐈‍⬛ Pin the Tail: a short "me-ow" (rises, then falls) */
  /** blow across a bottle (Bottle Band): a breathy hiss plus a soft whistle note */
  bottle(f = 330) { noise(0.4, 0.05, 0, 1800); tone(f, 0.9, 'sine', 0.28); tone(f * 2, 0.5, 'sine', 0.04); },
  meow() { void playCritter('cat').then(ok => { if (!ok) meowSynth(); }); },
};
