import { hubSay, hubStop } from './hubvoice';
/**
 * Tactile audio, summer koto BGM loop, crickets ambience, speechSynthesis voice,
 * and haptic vibration manager for Firefly Rice Fields.
 */
export class SoundManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private cricketTimer: number | null = null;
  private unlocked = false;
  private musicEnabled = true;
  private preferredVoice: SpeechSynthesisVoice | null = null;
  private speakingCallbacks: Array<(speaking: boolean) => void> = [];

  constructor() {
    this.initVoices();
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public onSpeakingChange(cb: (speaking: boolean) => void): () => void {
    this.speakingCallbacks.push(cb);
    return () => {
      this.speakingCallbacks = this.speakingCallbacks.filter((fn) => fn !== cb);
    };
  }

  private emitSpeaking(speaking: boolean): void {
    for (const cb of this.speakingCallbacks) {
      cb(speaking);
    }
  }

  private initVoices(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pickVoice = () => {
      try {
        const voices = window.speechSynthesis.getVoices();
        if (!voices || voices.length === 0) return;
        // Prefer natural en-US voices
        this.preferredVoice =
          voices.find((v) => /en[-_]US/i.test(v.lang) && /Samantha|Aria|Jenny|Google US|Natural|Female/i.test(v.name)) ||
          voices.find((v) => /en[-_]US/i.test(v.lang)) ||
          voices.find((v) => /^en/i.test(v.lang)) ||
          null;
      } catch {
        // Ignore in restricted environments
      }
    };
    pickVoice();
    try {
      window.speechSynthesis.onvoiceschanged = pickVoice;
    } catch {
      // Ignore
    }
  }

  /**
   * Must be called on the first user tap/click (e.g. Start button)
   * to cleanly unlock Web Audio, BGM, and speechSynthesis on mobile browsers.
   */
  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.85;
        this.masterGain.connect(this.ctx.destination);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.9;
        this.sfxGain.connect(this.masterGain);
      }
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    if (!this.bgmAudio) {
      const audio = new Audio('assets/audio/summer_koto_bgm.mp3');
      audio.loop = true;
      audio.volume = 0.28;
      audio.preload = 'auto';
      this.bgmAudio = audio;
    }

    if (this.musicEnabled && this.bgmAudio.paused) {
      void this.bgmAudio.play().catch(() => {});
    }

    if (!this.unlocked) {
      this.unlocked = true;
      this.startCricketAmbience();
    }
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (!this.bgmAudio) return;
    if (enabled) {
      if (this.unlocked) {
        void this.bgmAudio.play().catch(() => {});
      }
    } else {
      this.bgmAudio.pause();
    }
  }

  public toggleMusic(): boolean {
    this.setMusicEnabled(!this.musicEnabled);
    return this.musicEnabled;
  }

  /**
   * Speaks the target English word clearly and slightly slowly (en-US, rate ~0.85)
   * for junior high school learners.
   */
  public speakWord(word: string): void {
    // Learning Hub: the Hub's recorded voice first (../voice/), the tablet voice only if the pack doesn't have the word
    if (this.bgmAudio && this.musicEnabled) this.bgmAudio.volume = 0.14;
    this.emitSpeaking(true);
    hubStop();
    void hubSay(word).then((played) => {
      if (played) {
        this.emitSpeaking(false);
        if (this.bgmAudio && this.musicEnabled) this.bgmAudio.volume = 0.28;
      } else {
        this.speakWordTablet(word);
      }
    });
  }

  private speakWordTablet(word: string): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.emitSpeaking(true);
      globalThis.setTimeout(() => this.emitSpeaking(false), 650);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(word);
      utter.lang = 'en-US';
      utter.rate = 0.85;
      utter.pitch = 1.02;
      utter.volume = 1.0;
      if (this.preferredVoice) {
        utter.voice = this.preferredVoice;
      }

      // Gently duck BGM while speaking so the English phoneme is crystal clear
      if (this.bgmAudio && this.musicEnabled) {
        this.bgmAudio.volume = 0.14;
      }

      this.emitSpeaking(true);

      const restore = () => {
        this.emitSpeaking(false);
        if (this.bgmAudio && this.musicEnabled) {
          this.bgmAudio.volume = 0.28;
        }
      };

      utter.onend = restore;
      utter.onerror = restore;

      window.speechSynthesis.speak(utter);

      // Safety fallback in case onend doesn't fire in headless browsers
      window.setTimeout(restore, 1600);
    } catch {
      this.emitSpeaking(false);
    }
  }

  public vibrate(pattern: number | number[]): void {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore unsupported environments
    }
  }

  private ensureReady(): AudioContext | null {
    if (!this.ctx || !this.sfxGain) return null;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Soft summer night cricket chirps spaced gently in the background. */
  private startCricketAmbience(): void {
    if (this.cricketTimer !== null) return;
    const scheduleNext = () => {
      const delay = 2600 + Math.random() * 3400;
      this.cricketTimer = window.setTimeout(() => {
        if (this.musicEnabled) {
          this.playSoftCricketChirp();
        }
        scheduleNext();
      }, delay);
    };
    scheduleNext();
  }

  private playSoftCricketChirp(): void {
    const ctx = this.ensureReady();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const baseFreq = 4150 + Math.random() * 350;

    for (let i = 0; i < 3; i++) {
      const start = now + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.012, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.052);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.055);
    }
  }

  /** Soft water droplet plop when touching the flooded rice paddies. */
  public playWaterPlop(): void {
    const ctx = this.ensureReady();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const base = 360 + Math.random() * 140;
    osc.frequency.setValueAtTime(base * 0.72, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.95, now + 0.085);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  /** Friendly Japanese tree frog "kero-kero" croak. */
  public playFrogCroak(): void {
    const ctx = this.ensureReady();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    for (let i = 0; i < 2; i++) {
      const start = now + i * 0.13;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(175 + i * 28, start);
      osc.frequency.exponentialRampToValueAtTime(240 + i * 32, start + 0.09);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(720 + i * 110, start);
      filter.Q.value = 4.2;

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.11);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.12);
    }
  }

  /** Gentle rustling swish when touching rice stalks. */
  public playRiceRustle(): void {
    const ctx = this.ensureReady();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const dur = 0.22;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(1300, now + dur);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);
  }

  /** Warm glass mason jar clink. */
  public playJarClink(): void {
    const ctx = this.ensureReady();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const freqs = [1567.98, 2489.02]; // G6 + Eb7-ish warm glass bell partials

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * (0.98 + Math.random() * 0.04), now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.12 : 0.06, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0006, now + (idx === 0 ? 0.26 : 0.16));
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now);
      osc.stop(now + 0.28);
    });
  }

  /** Magical pentatonic chime arpeggio on correct firefly catch. */
  public playCorrectChime(): void {
    const ctx = this.ensureReady();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const notes = [587.33, 659.25, 880.0, 1174.66]; // D5, E5, A5, D6

    notes.forEach((freq, i) => {
      const t = now + i * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.45);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.47);
    });
  }

  /** Soft, non-harsh gentle double chime when the wrong firefly is tapped. */
  public playWrongSoft(): void {
    const ctx = this.ensureReady();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const notes = [440, 392]; // Soft A4 -> G4

    notes.forEach((freq, i) => {
      const t = now + i * 0.12;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.3);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.32);
    });
  }

  /** Ascending ethereal cascade when releasing all caught fireflies in the finale. */
  public playFinaleSparkle(): void {
    const ctx = this.ensureReady();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const scale = [587.33, 659.25, 783.99, 880.0, 1174.66, 1318.51, 1567.98];

    scale.forEach((freq, i) => {
      const t = now + i * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.75);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.78);
    });
  }

  public destroy(): void {
    if (this.cricketTimer !== null) {
      window.clearTimeout(this.cricketTimer);
      this.cricketTimer = null;
    }
    if (this.bgmAudio) {
      this.bgmAudio.pause();
      this.bgmAudio = null;
    }
  }
}
