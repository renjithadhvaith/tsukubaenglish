/* 🔊 World Gateway sound (Nov 2026): a river and a small piece of Japanese-style music, both made in the browser with
   the Web Audio API. No audio files, no downloads, no recordings: every sound here is original and synthesised.
   Following the papercraft skill's sound rules (references/sound.md): soft, low, sparse; music is optional, off by
   default and toggled by the person; nothing plays until they ask (a tap on the river, or the sound panel).
   - River: a flowing-water bed (brown noise, low-passed), a babbling layer (band-passed noise whose centre wanders)
     and now and then a soft droplet. Fades in over 1.5 s, out over 0.8 s; toggling never restarts what is playing.
   - Music: "Tsukuba Morning" (つくばの朝), a 16-bar piece written for this map in the yo scale (D E G A B), played on a
     synthesised koto-like plucked string over a quiet shō-like drone, at 66 bpm, with a small hall. Composed, not
     random (sound.md §8: "compose; don't noodle"); every second pass the plucks are a little sparser.
   - One AudioContext, made on the first tap (mobile browsers only allow sound after a gesture); one master volume and
     a mute. River and music each have their own fade, so they never double up. */
import { store } from '../lib/core';
import type { SeasonName, TapSoundKind } from './villageLife';

export type SoundState = { river: boolean; music: boolean; volume: number; muted: boolean; unlocked: boolean };
type Listener = (s: SoundState) => void;

const KEY = 'gatewaySound';
const SR = 24000;            // nothing in these voices sits above ~3 kHz
const BPM = 66, BEAT = 60 / BPM, BAR = 4 * BEAT;

/* the piece: [bar, beat, midi, beats long, velocity]; D4 = 62, yo scale D E G A B */
const D4 = 62, E4 = 64, G4 = 67, A4 = 69, B4 = 71, D5 = 74, E5 = 76, D3 = 50, A3 = 57, G3 = 55;
const MELODY: [number, number, number, number, number][] = [
  [0, 0, A4, 2, 0.8], [0, 2, G4, 1, 0.6], [0, 3, E4, 1, 0.6],
  [1, 0, D4, 3, 0.75],
  [2, 0, E4, 1, 0.6], [2, 1, G4, 1, 0.65], [2, 2, A4, 2, 0.8],
  [3, 0, B4, 2, 0.8], [3, 2, A4, 2, 0.65],
  [4, 0, D5, 1.5, 0.85], [4, 1.5, B4, 0.5, 0.55], [4, 2, A4, 2, 0.7],
  [5, 0, G4, 2, 0.7], [5, 2, E4, 1, 0.55], [5, 3, G4, 1, 0.6],
  [6, 0, A4, 4, 0.75],
  [8, 0, G4, 1, 0.6], [8, 1, A4, 1, 0.65], [8, 2, B4, 2, 0.8],
  [9, 0, D5, 2, 0.85], [9, 2, E5, 1, 0.7], [9, 3, D5, 1, 0.6],
  [10, 0, B4, 2, 0.75], [10, 2, A4, 2, 0.65],
  [11, 0, G4, 4, 0.7],
  [12, 0, E4, 1, 0.6], [12, 1, G4, 1, 0.6], [12, 2, A4, 1, 0.7], [12, 3, G4, 1, 0.55],
  [13, 0, E4, 2, 0.65], [13, 2, D4, 2, 0.6],
  [14, 0, E4, 1, 0.6], [14, 1, G4, 3, 0.7],
  [15, 0, D4, 4, 0.75],
];
/* the low strings: a fifth on the first beat of each bar, the root again on beat 3 (G in bars 3-4 and 11-12) */
const BASS = (bar: number): [number, number] => ((bar % 8 === 2 || bar % 8 === 3) ? [G3, D4] : [D3, A3]);
const BARS = 16;

/** a koto-like pluck, synthesised once per pitch: additive partials plucked near a quarter of the string (a hollow,
 *  woody tone), high partials dying fast, a small downward "twang" in pitch at the onset and a short pluck noise */
function koto(midi: number, rnd: () => number): Float32Array {
  const f = 440 * 2 ** ((midi - 69) / 12), len = Math.ceil(Math.min(3.6, 2.2 + (72 - midi) * 0.05) * SR), out = new Float32Array(len);
  const K = Math.max(3, Math.min(14, Math.floor(2800 / f)));
  for (let k = 1; k <= K; k++) {
    const amp = k ** -1.25 * Math.abs(Math.sin(Math.PI * k * 0.27)), dk = 1.2 + 0.85 * k * (f / 300) ** 0.3;
    let ph = rnd() * 2 * Math.PI, e = amp;
    const decay = Math.exp(-dk / SR);
    for (let i = 0; i < len; i++) {
      const bend = 1 + 0.014 * Math.exp(-i / (0.045 * SR));            // the twang: starts a little sharp
      ph += (2 * Math.PI * f * k * bend) / SR;
      out[i] = (out[i] ?? 0) + Math.sin(ph) * e; e *= decay;
    }
  }
  let lp = 0; const nN = Math.floor(0.012 * SR);
  for (let i = 0; i < nN; i++) { lp += 0.25 * (rnd() * 2 - 1 - lp); out[i] = (out[i] ?? 0) + lp * 0.18 * (1 - i / nN); }
  let pk = 1e-9;
  for (let i = 0; i < len; i++) { const v = (out[i] ?? 0) * Math.min(1, i / (0.003 * SR), (len - 1 - i) / (0.4 * SR)); out[i] = v; pk = Math.max(pk, Math.abs(v)); }
  for (let i = 0; i < len; i++) out[i] = (out[i] ?? 0) / pk;
  return out;
}

function rng(seed: number) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }

export class GatewaySound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private river: { gain: GainNode; stop: () => void } | null = null;
  private music: { gain: GainNode; stop: () => void } | null = null;
  private seasonName: SeasonName = 'spring';
  private seasonVoice: { season: SeasonName; gain: GainNode; stop: () => void } | null = null;
  private notes = new Map<number, AudioBuffer>();
  private hall: ConvolverNode | null = null;
  private listeners = new Set<Listener>();
  state: SoundState;

  constructor() {
    const saved = store.get<{ volume?: number; muted?: boolean }>(KEY, {});
    /* only the volume and the mute are remembered: nothing ever starts playing by itself */
    this.state = { river: false, music: false, volume: clamp(saved.volume ?? 0.6, 0, 1), muted: !!saved.muted, unlocked: false };
  }
  get supported(): boolean { return typeof window !== 'undefined' && !!(window.AudioContext || (window as any).webkitAudioContext); }
  on(f: Listener) { this.listeners.add(f); return () => { this.listeners.delete(f); }; }
  private emit() { const s = { ...this.state }; this.listeners.forEach((f) => f(s)); store.set(KEY, { volume: this.state.volume, muted: this.state.muted }); }

  /** create / resume the audio context: call it inside a tap or key handler */
  private unlock(): AudioContext | null {
    if (!this.supported) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = 0;
      const comp = this.ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;   // no sudden loud sounds
      this.master.connect(comp).connect(this.ctx.destination);
      this.hall = this.ctx.createConvolver(); this.hall.buffer = this.impulse(2.6);
      const wet = this.ctx.createGain(); wet.gain.value = 0.32; this.hall.connect(wet).connect(this.master);
      this.state.unlocked = true;
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    this.applyVolume();
    return this.ctx;
  }
  private target() { return this.state.muted ? 0 : this.state.volume * 0.8; }
  private applyVolume() { if (this.ctx && this.master) this.master.gain.setTargetAtTime(this.target(), this.ctx.currentTime, 0.12); }

  setVolume(v: number) { this.state.volume = clamp(v, 0, 1); this.applyVolume(); this.emit(); }
  setMuted(m: boolean) { this.state.muted = m; this.applyVolume(); this.emit(); }
  toggleRiver() { this.setRiver(!this.state.river); }
  toggleMusic() { this.setMusic(!this.state.music); }

  setRiver(on: boolean) {
    if (on === this.state.river) return;
    const ctx = this.unlock(); if (!ctx || !this.master) return;
    this.state.river = on;
    if (on) { this.river?.stop(); this.river = this.makeRiver(ctx, this.master); if (this.state.muted) this.setMuted(false); }
    else { const r = this.river; this.river = null; r?.stop(); }
    this.syncSeasonVoice();
    this.emit();
  }
  setMusic(on: boolean) {
    if (on === this.state.music) return;
    const ctx = this.unlock(); if (!ctx || !this.master) return;
    this.state.music = on;
    if (on) { this.music?.stop(); this.music = this.makeMusic(ctx); if (this.state.muted) this.setMuted(false); }
    else { const m = this.music; this.music = null; m?.stop(); }
    this.syncSeasonVoice();
    this.emit();
  }

  /** Current season voice playing underneath river/koto (`null` whenever sound switches are off). */
  get activeSeasonSound(): SeasonName | null { return this.seasonVoice?.season ?? null; }
  get isSoundOn(): boolean { return (this.state.river || this.state.music) && !this.state.muted; }

  /** Update the active season; NEVER unlocks Web Audio or starts sound if both panel switches are off. */
  setSeason(season: SeasonName) {
    this.seasonName = season;
    if (!this.state.river && !this.state.music) return;
    this.syncSeasonVoice();
  }

  private syncSeasonVoice() {
    const wantOn = this.state.river || this.state.music;
    if (!wantOn || !this.ctx || !this.master) {
      if (this.seasonVoice) { const old = this.seasonVoice; this.seasonVoice = null; old.stop(); }
      return;
    }
    if (this.seasonVoice?.season === this.seasonName) return;
    if (this.seasonVoice) { const old = this.seasonVoice; this.seasonVoice = null; old.stop(); }
    this.seasonVoice = this.makeSeasonVoice(this.ctx, this.master, this.seasonName);
  }

  /** Play a tiny one-shot chime for a map tap ONLY when sound is already turned ON in the panel. */
  playTapEffect(kind: TapSoundKind | null): boolean {
    if (!kind || !this.isSoundOn || !this.ctx || !this.master) return false;
    const ctx = this.ctx, t = ctx.currentTime;
    const dest = this.master;
    if (kind === 'torii-bell') {
      // Soft Japanese shrine suzu bell (D6 + A6 partials)
      for (const [f, amp, dur] of [[1174.7, 0.045, 0.48], [1760, 0.024, 0.34]] as const) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(dest); if (this.hall) g.connect(this.hall);
        o.start(t); o.stop(t + dur + 0.03);
      }
      return true;
    }
    if (kind === 'bicycle-bell') {
      for (const dt of [0, 0.095]) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(1318.5, t + dt);
        g.gain.setValueAtTime(0, t + dt); g.gain.linearRampToValueAtTime(0.036, t + dt + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.16);
        o.connect(g).connect(dest); o.start(t + dt); o.stop(t + dt + 0.18);
      }
      return true;
    }
    if (kind === 'bus-beep') {
      for (const dt of [0, 0.11]) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle'; o.frequency.setValueAtTime(440, t + dt);
        g.gain.setValueAtTime(0, t + dt); g.gain.linearRampToValueAtTime(0.03, t + dt + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.085);
        o.connect(g).connect(dest); o.start(t + dt); o.stop(t + dt + 0.1);
      }
      return true;
    }
    if (kind === 'splash') {
      this.droplet(ctx, dest, t, 960);
      return true;
    }
    // Gentle soft pop/whoosh for Tsunagi bounce, tractor puff, or kite loop
    this.droplet(ctx, dest, t, kind === 'tsunagi-pop' ? 780 : 560);
    return true;
  }

  /** everything off and the context closed (leaving the Gateway) */
  dispose() {
    this.river?.stop(); this.music?.stop(); this.seasonVoice?.stop();
    this.river = this.music = this.seasonVoice = null;
    this.state.river = this.state.music = false;
    const ctx = this.ctx; this.ctx = null; this.master = null; this.hall = null; this.notes.clear(); this.state.unlocked = false;
    if (ctx) window.setTimeout(() => { void ctx.close().catch(() => {}); }, 900);
    this.listeners.clear();
  }

  /* ---------- the river */
  private noise(ctx: AudioContext, seconds: number, brown: boolean): AudioBuffer {
    const n = Math.floor(seconds * ctx.sampleRate), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), r = rng(brown ? 7 : 11);
    let last = 0;
    for (let i = 0; i < n; i++) { const w = r() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; }
    const fade = Math.floor(0.05 * ctx.sampleRate);                       // a seamless loop: cross-fade the ends
    for (let i = 0; i < fade; i++) { const a = i / fade, j = n - fade + i; d[i] = (d[i] ?? 0) * a + (d[j] ?? 0) * (1 - a); }
    return b;
  }
  private makeRiver(ctx: AudioContext, out: AudioNode) {
    const gain = ctx.createGain(); gain.gain.value = 0; gain.connect(out);
    const loop = (buf: AudioBuffer) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; return s; };
    const bed = loop(this.noise(ctx, 6, true)), bedLp = ctx.createBiquadFilter(); bedLp.type = 'lowpass'; bedLp.frequency.value = 650;
    const bedG = ctx.createGain(); bedG.gain.value = 0.55; bed.connect(bedLp).connect(bedG).connect(gain);
    const bab = loop(this.noise(ctx, 5, false)), bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3.5; bp.frequency.value = 700;
    const babG = ctx.createGain(); babG.gain.value = 0.07; bab.connect(bp).connect(babG).connect(gain);
    bed.start(); bab.start();
    gain.gain.setTargetAtTime(0.9, ctx.currentTime, 0.5);                  // fade in (~1.5 s)
    const r = rng(23); let alive = true;
    const wander = () => {                                                  // the babble's centre and level wander
      if (!alive) return; const t = ctx.currentTime;
      bp.frequency.setTargetAtTime(420 + r() * 900, t, 0.18);
      babG.gain.setTargetAtTime(0.04 + r() * 0.07, t, 0.12);
      if (r() < 0.22) this.droplet(ctx, gain, t + r() * 0.2, 1400 + r() * 1400);
      timer = window.setTimeout(wander, 160 + r() * 260);
    };
    let timer = window.setTimeout(wander, 50);
    return { gain, stop: () => { alive = false; window.clearTimeout(timer); const t = ctx.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setTargetAtTime(0, t, 0.25); window.setTimeout(() => { try { bed.stop(); bab.stop(); } catch { /* ignore */ } gain.disconnect(); }, 1500); } };
  }
  private droplet(ctx: AudioContext, out: AudioNode, t: number, f: number) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.6, t + 0.05);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.025, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(g).connect(out); o.start(t); o.stop(t + 0.12);
  }

  /* ---------- the music */
  private impulse(seconds: number): AudioBuffer {
    const ctx = this.ctx!, n = Math.floor(seconds * ctx.sampleRate), b = ctx.createBuffer(2, n, ctx.sampleRate), r = rng(31);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const t = i / ctx.sampleRate, k = 0.05 + 0.2 * Math.exp(-2.4 * t); lp += k * (r() * 2 - 1 - lp); d[i] = t < 0.02 ? 0 : lp * Math.exp(-1.9 * t); } }
    return b;
  }
  private note(ctx: AudioContext, midi: number): AudioBuffer {
    let b = this.notes.get(midi);
    if (!b) { const data = koto(midi, rng(midi * 97)); b = ctx.createBuffer(1, data.length, SR); b.copyToChannel(data as any, 0); this.notes.set(midi, b); }
    return b;
  }
  private makeMusic(ctx: AudioContext) {
    const gain = ctx.createGain(); gain.gain.value = 0; gain.connect(this.master!); if (this.hall) gain.connect(this.hall);
    gain.gain.setTargetAtTime(0.85, ctx.currentTime, 1.2);                 // a slow fade in (~4 s)
    /* the shō-like drone: D4, A4 and E5 held very quietly, breathing slowly */
    const drone = ctx.createGain(); drone.gain.value = 0.0; drone.connect(gain);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(drone);
    const oscs = [D4, A4, E5].map((m, i) => { const o = ctx.createOscillator(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = 440 * 2 ** ((m - 69) / 12) * (1 + (i - 1) * 0.0015); o.connect(lp); o.start(); return o; });
    const breathe = () => { const t = ctx.currentTime; drone.gain.setTargetAtTime(0.018 + 0.012 * Math.sin(t / 3.2), t, 1.5); };
    const r = rng(41); let alive = true, next = ctx.currentTime + 0.3, bar = 0, pass = 0;
    const play = (midi: number, t: number, vel: number) => {
      const s = ctx.createBufferSource(); s.buffer = this.note(ctx, midi);
      const g = ctx.createGain(); g.gain.value = vel * 0.32;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.5; f.frequency.value = clamp(440 * 2 ** ((midi - 69) / 12) * (1.6 + 4 * vel), 500, 2600);
      const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null; if (p) p.pan.value = clamp((midi - 62) / 40, -0.35, 0.35);
      s.connect(f).connect(g); (p ? g.connect(p) : g).connect(gain);
      s.start(t);
    };
    const tick = () => {
      if (!alive) return;
      breathe();
      while (next < ctx.currentTime + 1.4) {                                  // a 1.4 s look-ahead
        const sparse = pass % 2 === 1;
        const [lo, hi] = BASS(bar);
        play(lo, next + r() * 0.02, 0.5); if (!sparse || r() > 0.4) play(hi, next + BEAT * 0.5 + r() * 0.02, 0.32);
        play(lo, next + BEAT * 2 + r() * 0.02, 0.38);
        for (const [b, beat, m, , v] of MELODY) if (b === bar && !(sparse && beat % 1 !== 0 && r() < 0.3)) play(m, next + beat * BEAT + r() * 0.03 + 0.015, v * (sparse ? 0.85 : 1) * (0.9 + r() * 0.2));
        const breath = bar % 8 === 7 ? 1.05 : 1;                              // a breath at the end of each phrase
        next += BAR * breath; bar = (bar + 1) % BARS; if (bar === 0) pass++;
      }
      timer = window.setTimeout(tick, 120);
    };
    let timer = window.setTimeout(tick, 0);
    return { gain, stop: () => { alive = false; window.clearTimeout(timer); const t = ctx.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setTargetAtTime(0, t, 0.3); window.setTimeout(() => { oscs.forEach((o) => { try { o.stop(); } catch { /* ignore */ } }); gain.disconnect(); }, 1800); } };
  }

  /* ---------- 25 Nov 2026: soft seasonal soundscapes (~1 s fade in/out, looping quietly under river & koto) */
  private makeSeasonVoice(ctx: AudioContext, out: AudioNode, season: SeasonName) {
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(out);
    if (this.hall && (season === 'spring' || season === 'autumn')) gain.connect(this.hall);
    // ~1 s smooth fade in (timeConstant 0.33 reaches ~95% in 1.0 s)
    gain.gain.setTargetAtTime(0.85, ctx.currentTime, 0.33);

    const r = rng(season === 'spring' ? 53 : season === 'summer' ? 67 : season === 'autumn' ? 79 : 89);
    let alive = true;
    let timer = 0;
    const stoppables: { stop: () => void }[] = [];

    if (season === 'spring') {
      // Spring birdsong: gentle distant sparrow / bush-warbler chirps every 2.2–4.2 s
      const phrase = () => {
        if (!alive) return;
        const t0 = ctx.currentTime + 0.05;
        const chirps = 2 + Math.floor(r() * 3);
        for (let k = 0; k < chirps; k++) {
          const st = t0 + k * (0.11 + r() * 0.07);
          const f0 = 2150 + r() * 750, f1 = f0 * (r() < 0.65 ? 1.24 : 0.84);
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(f0, st);
          o.frequency.exponentialRampToValueAtTime(f1, st + 0.075);
          g.gain.setValueAtTime(0, st);
          g.gain.linearRampToValueAtTime(0.022, st + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, st + 0.095);
          o.connect(g).connect(gain);
          o.start(st); o.stop(st + 0.11);
        }
        timer = window.setTimeout(phrase, 2200 + r() * 2000);
      };
      timer = window.setTimeout(phrase, 450);
    } else if (season === 'summer') {
      // Summer cicadas: soft distant bandpassed shimmer with gentle breathing swells
      const src = ctx.createBufferSource(); src.buffer = this.noise(ctx, 4, false); src.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3700; bp.Q.value = 5.5;
      const mod = ctx.createGain(); mod.gain.value = 0.012;
      const lfo = ctx.createOscillator(), lfoG = ctx.createGain();
      lfo.type = 'sine'; lfo.frequency.value = 14.5; lfoG.gain.value = 0.007;
      lfo.connect(lfoG).connect(mod.gain);
      const swell = ctx.createGain(); swell.gain.value = 0.4;
      src.connect(bp).connect(mod).connect(swell).connect(gain);
      src.start(); lfo.start();
      stoppables.push(src, lfo);
      const breathe = () => {
        if (!alive) return;
        const t = ctx.currentTime;
        swell.gain.setTargetAtTime(0.28 + r() * 0.65, t, 0.85);
        bp.frequency.setTargetAtTime(3450 + r() * 550, t, 0.7);
        timer = window.setTimeout(breathe, 1800 + r() * 1400);
      };
      timer = window.setTimeout(breathe, 120);
    } else if (season === 'autumn') {
      // Autumn bell-crickets (suzumushi): twin soft 3.9 kHz trills every 1.7–3.1 s
      const trill = () => {
        if (!alive) return;
        const t0 = ctx.currentTime + 0.05;
        for (let pass = 0; pass < 2; pass++) {
          const st = t0 + pass * 0.48;
          const dur = 0.34;
          const o = ctx.createOscillator(), env = ctx.createGain(), lfo = ctx.createOscillator(), lfoG = ctx.createGain();
          o.type = 'sine'; o.frequency.setValueAtTime(3880 + (r() - 0.5) * 90, st);
          env.gain.setValueAtTime(0, st);
          env.gain.linearRampToValueAtTime(0.014, st + 0.04);
          env.gain.setValueAtTime(0.014, st + dur - 0.06);
          env.gain.exponentialRampToValueAtTime(0.0001, st + dur);
          lfo.type = 'sine'; lfo.frequency.setValueAtTime(28, st);
          lfoG.gain.setValueAtTime(0.007, st);
          lfo.connect(lfoG).connect(env.gain);
          o.connect(env).connect(gain);
          o.start(st); o.stop(st + dur + 0.03);
          lfo.start(st); lfo.stop(st + dur + 0.03);
        }
        timer = window.setTimeout(trill, 1700 + r() * 1400);
      };
      timer = window.setTimeout(trill, 380);
    } else {
      // Winter soft wind: seamless brown-noise breeze wandering gently across low frequencies
      const src = ctx.createBufferSource(); src.buffer = this.noise(ctx, 5, true); src.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 340; bp.Q.value = 2.4;
      const wGain = ctx.createGain(); wGain.gain.value = 0.14;
      src.connect(bp).connect(wGain).connect(gain);
      src.start();
      stoppables.push(src);
      const gust = () => {
        if (!alive) return;
        const t = ctx.currentTime;
        bp.frequency.setTargetAtTime(240 + r() * 260, t, 0.9);
        wGain.gain.setTargetAtTime(0.08 + r() * 0.14, t, 0.8);
        timer = window.setTimeout(gust, 1600 + r() * 1500);
      };
      timer = window.setTimeout(gust, 100);
    }

    return {
      season,
      gain,
      stop: () => {
        alive = false;
        window.clearTimeout(timer);
        const t = ctx.currentTime;
        gain.gain.cancelScheduledValues(t);
        gain.gain.setTargetAtTime(0, t, 0.33); // ~1 s smooth fade out
        window.setTimeout(() => {
          stoppables.forEach((s) => { try { s.stop(); } catch { /* ignore */ } });
          gain.disconnect();
        }, 1250);
      },
    };
  }
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** the piece, exposed for tests: every note is in the D yo scale and inside the 16 bars */
export const PIECE = { MELODY, BARS, BPM, scale: [2, 4, 7, 9, 11] as const };
