/* 🎶 Chant music for 🥁 Beat Chant (11 Nov 2026).
   A small live band made in code: drums, bass, chords and a little tune, in three styles. Nothing is downloaded
   (slow school Wi-Fi), and every note is our own, so there is no copyright question.

   Timing: notes are scheduled on the audio clock a little ahead of time (the "look-ahead" pattern), so the beat
   stays steady on old tablets even when the page is busy. The game is told about each beat a moment before it
   sounds (`onBeat(n, inSec)`), so a highlight or a spoken word can land exactly on it.

   Uses the app's one shared audio engine (lib/voicepack sharedAudio), like lib/sfx. */
import { sharedAudio } from '../lib/voicepack';

export type ChantStyle = 'pop' | 'hiphop' | 'taiko';
export const CHANT_STYLES: { id: ChantStyle; label: string; ja: string }[] = [
  { id: 'pop', label: '🎵 Pop', ja: 'ポップ' },
  { id: 'hiphop', label: '🧢 Hip-hop', ja: 'ヒップホップ' },
  { id: 'taiko', label: '🏮 Matsuri', ja: 'おまつり' },
];

type Beat = (n: number, inSec: number) => void;
export type Groove = {
  start: (bpm: number, onBeat: Beat) => void;
  stop: () => void;
  setBpm: (bpm: number) => void;
  setStyle: (s: ChantStyle) => void;
  setVolume: (v: number) => void;
  /** music softer for a moment, so a spoken word is easy to hear */
  duck: (sec: number) => void;
  /** make bar `bar` (counted from 0, the count-in bar) a drum-roll break between rounds */
  breakAt: (bar: number) => void;
  running: () => boolean;
};

const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
/* chord roots for each bar (MIDI notes) and the chord shape */
const PROG: Record<ChantStyle, { root: number; chord: number[] }[]> = {
  pop: [{ root: 48, chord: [0, 4, 7] }, { root: 43, chord: [0, 4, 7] }, { root: 45, chord: [0, 3, 7] }, { root: 41, chord: [0, 4, 7] }], // C G Am F
  hiphop: [{ root: 45, chord: [0, 3, 7, 10] }, { root: 41, chord: [0, 4, 7, 11] }, { root: 48, chord: [0, 4, 7, 11] }, { root: 43, chord: [0, 4, 7, 10] }], // Am7 Fmaj7 Cmaj7 G7
  taiko: [{ root: 50, chord: [0, 7] }, { root: 50, chord: [0, 7] }, { root: 48, chord: [0, 7] }, { root: 50, chord: [0, 7] }], // D drone, a C bar
};
/* a short, catchy tune for the last beat of every second bar (16th steps 12–15), per style */
const TUNE: Record<ChantStyle, number[]> = { pop: [72, 74, 76, 79], hiphop: [69, 72, 74, 76], taiko: [74, 76, 79, 81] };
/* the taiko flute plays a yo-scale (D E G A B) phrase over two bars */
const FLUTE = [74, 0, 76, 0, 79, 0, 76, 74, 81, 0, 79, 0, 76, 0, 74, 0];

export function createGroove(): Groove {
  let a: AudioContext | null = null;
  let master: GainNode | null = null;
  let bus: GainNode | null = null; // master → bus (ducking) → limiter → speakers
  let noiseBuf: AudioBuffer | null = null;
  let style: ChantStyle = 'pop';
  let bpm = 96; let vol = 0.7;
  let on = false; let timer: ReturnType<typeof setTimeout> | null = null;
  let step = 0; let next = 0; let beatCb: Beat | null = null; const breaks = new Set<number>();

  const ctx = (): AudioContext | null => {
    if (a) return a;
    a = sharedAudio(); if (!a) return null;
    try {
      const lim = a.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.12;
      bus = a.createGain(); bus.gain.value = 1;
      master = a.createGain(); master.gain.value = vol * 0.55;
      master.connect(bus); bus.connect(lim); lim.connect(a.destination);
      noiseBuf = a.createBuffer(1, Math.floor(a.sampleRate * 0.5), a.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch { /* very old browser: silent, the game still runs */ }
    return a;
  };

  /* ---------- instruments (each note is a few short-lived nodes) ---------- */
  const env = (t: number, peak: number, dur: number, attack = 0.004): GainNode | null => {
    if (!a || !master) return null;
    const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur); g.connect(master); return g;
  };
  /** a note that holds (chords, bass, flute): quick attack, stays at 70 % for most of its length, then lets go */
  const envHold = (t: number, peak: number, dur: number): GainNode | null => {
    if (!a || !master) return null;
    const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + 0.008);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * 0.7), t + Math.min(0.08, dur * 0.3));
    g.gain.setValueAtTime(Math.max(0.0002, peak * 0.7), t + dur * 0.75); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(master); return g;
  };
  const osc = (t: number, type: OscillatorType, f: number, dur: number, peak: number, to?: number, filt?: number, hold = false) => {
    if (!a) return; const g = hold ? envHold(t, peak, dur) : env(t, peak, dur); if (!g) return;
    const o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur * 0.9);
    if (filt) { const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(filt, t); lp.frequency.exponentialRampToValueAtTime(Math.max(200, hold ? filt / 1.6 : filt / 4), t + dur); o.connect(lp); lp.connect(g); }
    else o.connect(g);
    o.start(t); o.stop(t + dur + 0.03);
  };
  const noise = (t: number, dur: number, peak: number, type: BiquadFilterType, freq: number, q = 0.8) => {
    if (!a || !noiseBuf) return; const g = env(t, peak, dur, 0.002); if (!g) return;
    const s = a.createBufferSource(); s.buffer = noiseBuf;
    const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    s.connect(f); f.connect(g); s.start(t); s.stop(t + dur + 0.03);
  };
  const kick = (t: number, big = 1) => osc(t, 'sine', 150, 0.22, 0.75 * big, 42);
  const snare = (t: number) => { noise(t, 0.16, 0.45, 'bandpass', 1900, 0.9); osc(t, 'triangle', 210, 0.08, 0.25, 140); };
  const clap = (t: number) => { for (const k of [0, 0.011, 0.023]) noise(t + k, 0.1, 0.38, 'bandpass', 1300, 1.4); };
  const hat = (t: number, open = false) => noise(t, open ? 0.14 : 0.04, open ? 0.2 : 0.17, 'highpass', 5500); /* the app's audio runs at 24 kHz, so hats stay below 12 kHz */
  const bass = (t: number, m: number, dur: number) => osc(t, 'sawtooth', midi(m), dur, 0.22, undefined, 900, true);
  /* chords and the tune are louder than a studio mix: class TVs and tablets have almost no bass */
  const stab = (t: number, root: number, chord: number[], dur: number, peak = 0.11) => chord.forEach(c => { osc(t, 'triangle', midi(root + 24 + c), dur, peak, undefined, 3000, true); osc(t, 'sawtooth', midi(root + 24 + c), dur, peak * 0.35, undefined, 1800, true); });
  const bell = (t: number, m: number) => { osc(t, 'square', midi(m), 0.18, 0.09, undefined, 3200); osc(t, 'sine', midi(m + 12), 0.22, 0.08); };
  const don = (t: number) => { osc(t, 'sine', 95, 0.42, 0.7, 48); noise(t, 0.06, 0.25, 'lowpass', 400); };
  const ka = (t: number) => { osc(t, 'square', 1250, 0.03, 0.12); noise(t, 0.03, 0.18, 'highpass', 3000); };
  const flute = (t: number, m: number, dur: number) => {
    if (!a) return; const g = envHold(t, 0.16, dur); if (!g) return;
    const o = a.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(midi(m), t);
    const lfo = a.createOscillator(); const lg = a.createGain(); lfo.frequency.value = 5.5; lg.gain.value = midi(m) * 0.012; lfo.connect(lg); lg.connect(o.frequency);
    o.connect(g); o.start(t); lfo.start(t); o.stop(t + dur + 0.03); lfo.stop(t + dur + 0.03);
  };

  /** one 16th step of the song */
  const play = (s: number, t: number) => {
    const bar = Math.floor(s / 16), i = s % 16, sixteenth = 60 / bpm / 4;
    const P = PROG[style][bar % 4]!;
    if (bar === 0) { /* count-in: 1, 2, 3, 4 — a kick and a high blip on each beat (the first one higher) */
      if (i % 4 === 0) { kick(t, 0.7); bell(t, i === 0 ? 84 : 79); } else if (i % 2 === 0) hat(t);
      return;
    }
    if (breaks.has(bar)) { /* drum roll into the next round */
      if (style === 'taiko') { if (i % 2 === 0) don(t); else ka(t); } else { snare(t); if (i % 4 === 0) kick(t, 0.8); }
      if (i === 15) { stab(t, P.root, P.chord, sixteenth * 3, 0.09); }
      return;
    }
    if (style === 'pop') {
      if (i % 4 === 0) kick(t);
      if (i === 4 || i === 12) clap(t);
      if (i % 2 === 0) hat(t, i === 14); else if (i === 7 || i === 15) hat(t);
      if (i % 2 === 0) bass(t, P.root + (i % 4 === 2 ? 12 : 0), sixteenth * 1.7);
      if (i === 2 || i === 6 || i === 10 || i === 14) stab(t, P.root, P.chord, sixteenth * 1.4);
      if (bar % 2 === 1 && i >= 12) bell(t, TUNE.pop[i - 12]!);
    } else if (style === 'hiphop') {
      const sw = i % 2 === 1 ? sixteenth * 0.28 : 0; /* swing: the off 16ths come late */
      if (i === 0 || i === 7 || i === 10) kick(t + sw);
      if (i === 4 || i === 12) { snare(t); clap(t); }
      if (i % 2 === 0) hat(t);
      if (i === 11) hat(t + sw);
      if (i === 0 || i === 10) bass(t + sw, P.root, sixteenth * (i === 0 ? 5 : 4));
      if (i === 0) stab(t, P.root, P.chord, sixteenth * 7, 0.085);
      if (bar % 2 === 1 && i >= 12) bell(t + sw, TUNE.hiphop[i - 12]!);
    } else {
      if (i === 0 || i === 6 || i === 8) don(t);
      if (i === 12 || i === 14) don(t);
      if (i === 3 || i === 11 || i === 10) ka(t);
      if (i % 4 === 2) hat(t);
      if (i === 0) bass(t, P.root - 12, sixteenth * 14);
      const fm = FLUTE[(bar % 2) * 8 + Math.floor(i / 2)] ?? 0;
      if (i % 2 === 0 && fm) flute(t, fm, sixteenth * 1.9);
    }
  };

  const tick = () => {
    if (!on || !a) return;
    const ahead = 0.14;
    while (next < a.currentTime + ahead) {
      if (step % 4 === 0 && beatCb) { const n = step / 4, at = next; const cb = beatCb; cb(n, Math.max(0, at - a.currentTime)); }
      play(step, next);
      next += 60 / bpm / 4; step++;
    }
    timer = setTimeout(tick, 25);
  };

  return {
    start(b, onBeat) {
      const c = ctx(); bpm = b; beatCb = onBeat; if (!c) return;
      try { if (c.state !== 'running') void c.resume(); } catch { /* needs a tap */ }
      if (master) { master.gain.cancelScheduledValues(c.currentTime); master.gain.setValueAtTime(vol * 0.55, c.currentTime); }
      on = true; step = 0; breaks.clear(); next = c.currentTime + 0.08;
      if (timer) clearTimeout(timer); tick();
    },
    stop() {
      on = false; if (timer) clearTimeout(timer); timer = null; beatCb = null;
      if (a && master) { try { master.gain.setTargetAtTime(0.0001, a.currentTime, 0.05); } catch { /* ignore */ } }
    },
    setBpm(b) { bpm = Math.max(60, Math.min(160, b)); },
    setStyle(s) { style = s; },
    setVolume(v) { vol = Math.max(0, Math.min(1, v)); if (a && master && on) master.gain.setTargetAtTime(vol * 0.55, a.currentTime, 0.03); },
    duck(sec) {
      if (!a || !bus) return; const t = a.currentTime;
      try { bus.gain.cancelScheduledValues(t); bus.gain.setTargetAtTime(0.38, t, 0.02); bus.gain.setTargetAtTime(1, t + sec, 0.08); } catch { /* ignore */ }
    },
    breakAt(bar) { breaks.add(bar); },
    running: () => on,
  };
}
