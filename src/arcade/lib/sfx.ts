import { sharedAudio, vpBusy } from './voicepack';
import { setCritterVolume, playCritter } from './critters';
import { store } from './core';
let ctx: AudioContext | null = null;
let vol = 0.7;

/* 🔔 Sound style (Nov 2026, teacher switch in 🖼️ Pictures & look; saved on this device):
   🎻 'classic' (default) = every sound exactly as before: the same recipes, no extra rules.
   ✨ 'premium' = soft keys, small bells and a little glass for the interface and learning sounds below, with
   guard times (no pile-ups when a child taps fast), a cap on ringing notes, and the voice first: while a word is
   spoken, interface sounds are skipped and learning sounds play at a third. Sounds that belong to a game itself
   (boom, kick, hat, croak, splash, rain, roll, boing, bottle, meow) are the same in both styles.
   🤫 Classroom quiet (both styles): interface sounds are silent, everything else plays at 45%. The voice is never changed. */
export type SoundStyle = 'classic' | 'premium';
let style: SoundStyle = store.get<string>('sfx.style', 'classic') === 'premium' ? 'premium' : 'classic';
let quiet = store.get<boolean>('sfx.quiet', false);
export const getSoundStyle = (): SoundStyle => style;
export const getQuiet = (): boolean => quiet;
export function setSoundStyle(v: SoundStyle) { style = v === 'premium' ? 'premium' : 'classic'; store.set('sfx.style', style); }
export function setQuiet(v: boolean) { quiet = !!v; store.set('sfx.quiet', quiet); setCritterVolume(vol * (quiet ? QUIET_REST : 1)); }
const QUIET_REST = 0.45;
type Ch = 'ui' | 'learn' | 'game';
/** this call's volume factor for a channel (1 = unchanged; 0 = skip) */
function chMul(ch: Ch): number {
  const base = quiet ? (ch === 'ui' ? 0 : QUIET_REST) : 1;
  if (base <= 0) return 0;
  /* Never drown out or interrupt active pronunciation even in Classic mode */
  if (speaking()) return ch === 'ui' ? 0 : base * 0.45;
  return base;
}
let cm = 1; /* the factor for the sound being made right now (set at the start of each sound below) */

export function setSfxVolume(v: number) { vol = v; setCritterVolume(v * (quiet ? QUIET_REST : 1)); }
function ac(): AudioContext | null {
  try {
    if (!ctx) ctx = sharedAudio(); /* v30: the same audio engine as the American voice (two engines made old tablets stutter) */
    if (!ctx) { const C: any = (window as any).AudioContext || (window as any).webkitAudioContext; if (!C) return null; ctx = new C(); }
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => { /* needs a tap */ }); /* iPad after an app switch: "interrupted" */
    return ctx;
  } catch { return null; }
}
function tone(freq: number, dur: number, type: OscillatorType = 'sine', gain = 0.2, when = 0, slideTo?: number) {
  const a = ac(); if (!a || vol <= 0 || cm <= 0) return;
  const t = a.currentTime + when;
  const o = a.createOscillator(); const g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain * vol * cm, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur: number, gain = 0.2, when = 0, hp = 1000) {
  const a = ac(); if (!a || vol <= 0 || cm <= 0) return;
  const t = a.currentTime + when;
  const buf = a.createBuffer(1, Math.max(1, Math.floor(a.sampleRate * dur)), a.sampleRate);
  const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(); s.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
  const g = a.createGain(); g.gain.setValueAtTime(gain * vol * cm, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(a.destination); s.start(t);
}

/* ---------- ✨ Premium voices (only used when the style is 'premium') ---------- */
let pOut: GainNode | null = null; let pRev: ConvolverNode | null = null; let live = 0;
const lowEnd = () => { try { const n: any = navigator; return (n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory || 8) <= 3; } catch { return false; } };
function pBus(a: AudioContext): GainNode {
  if (pOut && pOut.context === a) return pOut;
  const comp = a.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.003; comp.release.value = 0.2;
  pOut = a.createGain(); pOut.gain.value = 1; pOut.connect(comp); comp.connect(a.destination);
  if (!lowEnd()) { /* a short, soft room (made once, ~1 s): no sound files */
    const len = Math.floor(a.sampleRate * 1.1); const ir = a.createBuffer(2, len, a.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    pRev = a.createConvolver(); pRev.buffer = ir; const wet = a.createGain(); wet.gain.value = 0.18; pRev.connect(wet); wet.connect(pOut);
  }
  return pOut;
}
let pm = 1; /* this premium sound's volume factor (channel, quiet, voice) */
function pOsc(type: OscillatorType, f: number, at: number, peak: number, att: number, dec: number, f2 = 0, rev = 0) {
  const a = ac(); if (!a) return; const out = pBus(a); const t = a.currentTime + 0.005 + at;
  const o = a.createOscillator(); const g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + att + dec * 0.6);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(Math.max(0.0002, peak * vol * pm), t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + att + dec);
  o.connect(g); g.connect(out); if (rev && pRev) { const s = a.createGain(); s.gain.value = rev; g.connect(s); s.connect(pRev); }
  live++; o.onended = () => { live--; }; o.start(t); o.stop(t + att + dec + 0.05);
}
function pHiss(at: number, peak: number, dur: number, type: BiquadFilterType, f: number, q: number, f2 = 0) {
  const a = ac(); if (!a) return; const out = pBus(a); const t = a.currentTime + 0.005 + at;
  const n = Math.max(1, Math.floor(a.sampleRate * (dur + 0.02))); const b = a.createBuffer(1, n, a.sampleRate); const x = b.getChannelData(0);
  for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(); s.buffer = b; const fl = a.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(Math.max(0.0002, peak * vol * pm), t + Math.min(0.004, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.03);
}
/** a soft celesta-like bell: the note, two gentle overtones and a little warmth below */
function pBell(f: number, at: number, peak: number, dec: number) {
  pOsc('sine', f, at, peak, 0.004, dec, 0, 0.5); pOsc('sine', f * 2, at, peak * 0.22, 0.003, dec * 0.55, 0, 0.5);
  pOsc('sine', f * 3.01, at, peak * 0.09, 0.002, dec * 0.32, 0, 0.6); pOsc('triangle', f * 0.5, at, peak * 0.12, 0.01, dec * 0.4);
}
/** 🛸 a glassy FM tone (sci-fi taps): a sine whose brightness (modulation) fades faster than its loudness, with a little stereo place */
function pFM(f: number, ratio: number, index: number, at: number, peak: number, dec: number, pan = 0, rev = 0.35) {
  const a = ac(); if (!a) return; const out = pBus(a); const t = a.currentTime + 0.005 + at;
  const c = a.createOscillator(); const m = a.createOscillator(); const mg = a.createGain(); const g = a.createGain();
  c.type = 'sine'; m.type = 'sine'; c.frequency.setValueAtTime(f, t); m.frequency.setValueAtTime(f * ratio, t);
  mg.gain.setValueAtTime(f * index, t); mg.gain.exponentialRampToValueAtTime(Math.max(1, f * index * 0.03), t + dec * 0.6);
  m.connect(mg); mg.connect(c.frequency);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(Math.max(0.0002, peak * vol * pm), t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
  c.connect(g);
  let end: AudioNode = g;
  if (pan && typeof a.createStereoPanner === 'function') { const p = a.createStereoPanner(); p.pan.value = pan; g.connect(p); end = p; }
  end.connect(out); if (rev && pRev) { const s = a.createGain(); s.gain.value = rev; end.connect(s); s.connect(pRev); }
  live += 2; c.onended = () => { live -= 2; }; c.start(t); m.start(t); c.stop(t + dec + 0.05); m.stop(t + dec + 0.05);
}
/* 🛸 Sci-fi interface sounds (Nov 2026, "Button sounds: 🛸 Sci-fi" in 🖼️ Pictures & look; the default).
   One pentatonic family (E, F♯, A, B, C♯) so every sound fits with the others, short and soft, never a beep:
   tap = a small glass blip · select = two notes up (a setting chip) · open / close = a panel sliding open or shut ·
   unit = the bigger "warp" for choosing a grade, a unit, a game or a card. */
const SCI = {
  tap() { pFM(1760, 2, 0.55, 0, 0.24, 0.09, 0.12); pOsc('sine', 2217, 0, 0.09, 0.002, 0.05, 3320); pHiss(0, 0.04, 0.012, 'highpass', 6500, 0.7); },
  select() { pFM(1318.5, 2, 0.5, 0, 0.18, 0.12, -0.15); pFM(1975.5, 2, 0.45, 0.05, 0.17, 0.22, 0.15); pHiss(0, 0.035, 0.01, 'highpass', 6500, 0.7); },
  open() { pHiss(0, 0.08, 0.22, 'bandpass', 620, 1.1, 3400); pOsc('sine', 660, 0, 0.1, 0.01, 0.18, 1320, 0.3); pFM(1760, 3, 0.7, 0.13, 0.15, 0.32, 0.2); },
  close() { pHiss(0, 0.07, 0.18, 'bandpass', 3000, 1.1, 600); pOsc('sine', 1320, 0, 0.09, 0.006, 0.14, 660, 0.2); pFM(880, 2, 0.4, 0.09, 0.1, 0.14, -0.1, 0.2); },
  unit() {
    pOsc('sine', 190, 0, 0.22, 0.003, 0.13, 72);                                /* a soft low "thum" you feel more than hear */
    pHiss(0, 0.06, 0.17, 'bandpass', 900, 1.3, 4200);                           /* air rushing upward */
    pFM(1318.5, 3.5, 1.3, 0.02, 0.2, 0.55, -0.22, 0.45);                        /* the glass bell */
    pFM(1760, 2, 0.5, 0.075, 0.14, 0.32, 0.22, 0.45); pFM(2637, 2, 0.35, 0.13, 0.1, 0.42, 0, 0.55);
  },
};
export type SciKind = keyof typeof SCI;
const SCI_GUARD: Record<SciKind, number> = { tap: 45, select: 70, open: 160, close: 160, unit: 140 };
function pSparkle(at: number, peak: number, base: number) { [1, 1.26, 1.5, 2].forEach((m, i) => pOsc('sine', base * m, at + i * 0.034, peak * (1 - i * 0.18), 0.002, 0.16, 0, 0.8)); }
const GUARD: Record<string, number> = { press: 60, tick: 50, flip: 80, whoosh: 250, good: 120, bad: 200, win: 1200, coin: 60, pop: 50, enter: 400, mascot: 6000 };
const lastAt: Record<string, number> = {};
const speaking = () => { try { if (vpBusy()) return true; return !!(window.speechSynthesis && window.speechSynthesis.speaking); } catch { return false; } };
/** may this premium sound play now? sets pm (its volume factor) */
function pOk(ev: string, ch: Ch): boolean {
  if (vol <= 0) return false;
  const m = chMul(ch); if (m <= 0) return false;
  const talk = speaking(); if (talk && ch === 'ui') return false;           /* the voice comes first */
  if (live > 24 && ch === 'ui') return false; if (live > 48) return false;  /* never a pile of ringing notes */
  const now = Date.now(); if (now - (lastAt[ev] || 0) < (GUARD[ev] || 60)) return false; lastAt[ev] = now;
  pm = m * (talk ? 0.35 : 1);
  return true;
}
const P = () => style === 'premium';
/** each grade's own two notes (✨ Premium grade entrance): elementary higher, junior high lower and warmer */
const CHIME: Record<string, [number, number]> = { g3: [1046.5, 1318.5], g4: [1174.7, 1568], g5: [1318.5, 1760], g6: [1568, 2093], g7: [523.25, 784], g8: [587.3, 880], g9: [659.3, 987.8] };
const prem = {
  press() { pHiss(0, 0.11, 0.012, 'bandpass', 2600, 1.4); pOsc('sine', 1300, 0, 0.07, 0.001, 0.022, 640); },
  tick() { pOsc('sine', 1760, 0, 0.06, 0.002, 0.03, 1500); pHiss(0, 0.03, 0.008, 'bandpass', 4200, 2); },
  flip() { pOsc('triangle', 392, 0, 0.09, 0.006, 0.11, 0, 0.15); pOsc('sine', 196, 0, 0.08, 0.004, 0.07); pHiss(0, 0.04, 0.02, 'lowpass', 1800, 0.7); },
  whoosh() { pHiss(0, 0.05, 0.28, 'bandpass', 520, 0.9, 2300); },
  good() { pBell(1318.5, 0, 0.11, 0.6); pSparkle(0.05, 0.035, 2637); },
  bad() { pOsc('sine', 392, 0, 0.08, 0.012, 0.2, 349); pOsc('triangle', 196, 0, 0.03, 0.012, 0.16); },
  win() { [1046.5, 1318.5, 1568, 2093].forEach((f, i) => pBell(f, [0, 0.11, 0.22, 0.38][i] ?? 0, 0.11, i === 3 ? 1.6 : 0.55)); pSparkle(0.42, 0.035, 3136); },
  coin() { pBell(1975.5, 0, 0.08, 0.25); pBell(2637, 0.07, 0.07, 0.4); },
  pop() { pOsc('sine', 620, 0, 0.08, 0.003, 0.05, 1240); pHiss(0, 0.03, 0.015, 'bandpass', 3000, 1.5); },
};

/* the old computer-made frog / cat are kept as a fallback when the real-sounding clip cannot load */
const croakSynth = () => { for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) tone(k % 2 ? 190 : 150, 0.03, 'sawtooth', 0.14, r * 0.24 + k * 0.032, 110); };
const meowSynth = () => { tone(600, 0.14, 'sawtooth', 0.07, 0, 950); tone(950, 0.32, 'sawtooth', 0.07, 0.12, 520); tone(1200, 0.14, 'triangle', 0.12, 0, 1900); tone(1900, 0.32, 'triangle', 0.1, 0.12, 1000); };
export const sfx = {
  good() { if (P()) { if (pOk('good', 'learn')) prem.good(); return; } cm = chMul('learn'); tone(880, 0.12, 'triangle', 0.25); tone(1320, 0.18, 'triangle', 0.2, 0.09); },
  bad() { if (P()) { if (pOk('bad', 'learn')) prem.bad(); return; } cm = chMul('learn'); tone(260, 0.22, 'sine', 0.22, 0, 160); },
  win() { if (P()) { if (pOk('win', 'learn')) prem.win(); return; } cm = chMul('learn'); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.22, i * 0.12)); },
  tick() { if (P()) { if (pOk('tick', 'ui')) prem.tick(); return; } cm = chMul('ui'); tone(1400, 0.03, 'square', 0.06); },
  /** 🔈 a soft key press (lib/tactile.ts): a quiet low "tok", 45 ms */
  press() { if (P()) { if (pOk('press', 'ui')) prem.press(); return; } cm = chMul('ui'); tone(520, 0.045, 'sine', 0.07, 0, 330); noise(0.02, 0.025, 0, 2500); },
  pop() { if (P()) { if (pOk('pop', 'learn')) prem.pop(); return; } cm = chMul('learn'); noise(0.12, 0.35, 0, 600); tone(500, 0.08, 'square', 0.12, 0, 120); },
  boom() { cm = chMul('game'); noise(0.6, 0.5, 0, 80); tone(90, 0.5, 'sine', 0.5, 0, 30); },
  kick() { cm = chMul('game'); tone(130, 0.16, 'sine', 0.7, 0, 45); },
  hat() { cm = chMul('game'); noise(0.04, 0.15, 0, 7000); },
  flip() { if (P()) { if (pOk('flip', 'ui')) prem.flip(); return; } cm = chMul('ui'); tone(600, 0.05, 'triangle', 0.12, 0, 900); },
  coin() { if (P()) { if (pOk('coin', 'learn')) prem.coin(); return; } cm = chMul('learn'); tone(988, 0.08, 'square', 0.12); tone(1319, 0.2, 'square', 0.12, 0.08); },
  /* 🐸 Lily Leap: a frog "ribbit" (two short croaks), a splash, and a soft rain loop */
  croak() { void playCritter('frog').then(ok => { if (!ok) { cm = chMul('game'); croakSynth(); } }); },
  splash() { cm = chMul('game'); noise(0.4, 0.35, 0, 350); tone(420, 0.18, 'sine', 0.14, 0, 110); },
  rain(): () => void { // returns stop()
    const a = ac(); if (!a || vol <= 0) return () => {};
    try {
      const buf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = a.createBufferSource(); src.buffer = buf; src.loop = true;
      const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400;
      const g = a.createGain(); g.gain.value = 0.05 * vol * chMul('game'); src.connect(f); f.connect(g); g.connect(a.destination); src.start();
      return () => { try { g.gain.setTargetAtTime(0.0001, a.currentTime, 0.15); setTimeout(() => { try { src.stop(); } catch { /* ignore */ } }, 400); } catch { /* ignore */ } };
    } catch { return () => {}; }
  },
  roll(sec = 1.2) { cm = chMul('game'); const n = Math.floor(sec / 0.06); for (let i = 0; i < n; i++) noise(0.04, 0.12 + i / n * 0.2, i * 0.06, 300); },
  whoosh() { if (P()) { if (pOk('whoosh', 'ui')) prem.whoosh(); return; } cm = chMul('ui'); noise(0.3, 0.2, 0, 2000); },
  boing() { cm = chMul('game'); tone(300, 0.3, 'sine', 0.25, 0, 900); },
  /* 🐈‍⬛ Pin the Tail: a short "me-ow" (rises, then falls) */
  /** blow across a bottle (Bottle Band): a breathy hiss plus a soft whistle note */
  bottle(f = 330) { cm = chMul('game'); noise(0.4, 0.05, 0, 1800); tone(f, 0.9, 'sine', 0.28); tone(f * 2, 0.5, 'sine', 0.04); },
  meow() { void playCritter('cat').then(ok => { if (!ok) { cm = chMul('game'); meowSynth(); } }); },
  /** ✨ Premium only: the grade's two-note chime when a grade page opens (lib/enter.ts). 🎻 Classic: silent, as before. */
  enter(gid: string) { if (!P()) return; const n = CHIME[gid]; if (!n || !pOk('enter', 'ui')) return; pBell(n[0], 0, 0.13, 0.9); pBell(n[1], 0.11, 0.12, 1.2); },
  /** ✨ Premium only: a tiny "bloop" with a high bell when Tsunagi pops up to cheer (lib/juice.ts). 🎻 Classic: silent. */
  mascot() { if (!P() || !pOk('mascot', 'learn')) return; pOsc('sine', 520, 0, 0.06, 0.004, 0.06, 900); pBell(2093, 0.05, 0.03, 0.25); },
  /** 🛸 a sci-fi interface sound (lib/tactile.ts, both sound styles). An interface sound: silent in classroom quiet and while the app is talking. */
  sci(kind: SciKind) { const k: SciKind = SCI[kind] ? kind : 'tap'; GUARD['sci-' + k] = SCI_GUARD[k]; if (pOk('sci-' + k, 'ui')) SCI[k](); },
};
