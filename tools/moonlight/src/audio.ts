import { hubSay, hubStop } from './hubvoice';
import type { SyllableToken } from './types';

// Pentatonic D major / B minor dreamy chords (frequencies in Hz)
const CRYSTAL_CHORDS: number[][] = [
  [293.66, 369.99, 440.0, 554.37, 659.25], // Dmaj9
  [246.94, 293.66, 369.99, 440.0, 587.33], // Bm7
  [196.0, 293.66, 369.99, 493.88, 587.33], // Gmaj7
  [220.0, 329.63, 440.0, 554.37, 659.25],  // A6/9
  [329.63, 392.0, 493.88, 587.33, 739.99], // Em9
  [369.99, 440.0, 554.37, 659.25, 880.0],  // F#m7
];

const PENTATONIC_NOTES = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99, 880.0];

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private bgmBuffer: AudioBuffer | null = null;
  private bgmSource: AudioBufferSourceNode | null = null;
  private bgmLoading = false;
  private bgmStarted = false;
  private musicEnabled = true;
  private unlocked = false;
  private progressLayer = 0; // 0..8
  private strumIndex = 0;
  private arpTimer = 0;
  private arpStep = 0;

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.85;
        this.masterGain.connect(this.ctx.destination);

        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = this.musicEnabled ? 0.38 : 0.0;
        this.bgmGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.8;
        this.sfxGain.connect(this.masterGain);
      }
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    this.unlocked = true;
    this.ensureBgmLoadedAndPlaying();

    // Gently prime speechSynthesis on first user gesture
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
      }
    } catch {
      // Ignore speechSynthesis errors in restricted environments
    }
  }

  private ensureBgmLoadedAndPlaying(): void {
    if (!this.ctx || !this.bgmGain || this.bgmStarted || this.bgmLoading) return;
    this.bgmLoading = true;

    fetch('assets/audio/bgm_moonlight.mp3')
      .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error('BGM fetch failed'))))
      .then((arr) => (this.ctx ? this.ctx.decodeAudioData(arr) : Promise.reject(new Error('No ctx'))))
      .then((decoded) => {
        this.bgmBuffer = decoded;
        this.bgmLoading = false;
        this.startBgmLoop();
      })
      .catch(() => {
        this.bgmLoading = false;
      });
  }

  private startBgmLoop(): void {
    if (!this.ctx || !this.bgmGain || !this.bgmBuffer || this.bgmStarted) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.bgmBuffer;
    src.loop = true;
    src.connect(this.bgmGain);
    src.start(0);
    this.bgmSource = src;
    this.bgmStarted = true;
  }

  public setProgressLayer(creatureIndex: number): void {
    this.progressLayer = Math.max(0, Math.min(8, creatureIndex));
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(enabled ? 0.38 : 0.0, this.ctx.currentTime, 0.08);
    }
  }

  public toggleMusic(): boolean {
    this.setMusicEnabled(!this.musicEnabled);
    return this.musicEnabled;
  }

  /**
   * Subtle layered procedural crystalline chimes that build up as Rin progresses (layers 1..8).
   */
  public updateAmbientLayer(dtSec: number, isFinale: boolean): void {
    if (!this.unlocked || !this.musicEnabled || !this.ctx || !this.bgmGain) return;
    if (this.progressLayer <= 0 && !isFinale) return;

    const interval = isFinale ? 0.3125 : Math.max(0.38, 0.9 - this.progressLayer * 0.06);
    this.arpTimer += dtSec;
    if (this.arpTimer >= interval) {
      this.arpTimer -= interval;
      const chord = CRYSTAL_CHORDS[Math.floor(this.arpStep / 4) % CRYSTAL_CHORDS.length];
      const freq = chord[this.arpStep % chord.length] * (isFinale ? 2 : 1);
      this.arpStep++;
      this.playSoftChime(freq, isFinale ? 0.08 : 0.045, 0.55);
    }
  }

  private playSoftChime(freq: number, volume: number, duration: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.bgmGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public playJump(powered: boolean): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = powered ? 'triangle' : 'sine';
    const startFreq = powered ? 392 : 330;
    const endFreq = powered ? 880 : 587;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + (powered ? 0.24 : 0.16));

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(powered ? 0.22 : 0.14, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (powered ? 0.34 : 0.2));

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.38);

    if (powered) {
      this.playStrumNote(0.8);
    }
  }

  public playStrumNote(intensity = 0.7): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const freq = PENTATONIC_NOTES[this.strumIndex % PENTATONIC_NOTES.length];
    this.strumIndex++;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, now);
    filter.frequency.exponentialRampToValueAtTime(650, now + 0.42);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16 * intensity, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.48);
    osc2.stop(now + 0.48);
  }

  public playBeatTick(stressed: boolean): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    if (stressed) {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(146.83, now + 0.14);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    }

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  public playCorrectChord(comboIdx: number): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const chord = CRYSTAL_CHORDS[comboIdx % CRYSTAL_CHORDS.length];

    chord.forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.022;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3400, t);
      filter.frequency.exponentialRampToValueAtTime(900, t + 0.65);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.75);
    });
  }

  /** Soft gentle fizzle — never harsh or punishing */
  public playFizzle(): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(175, now + 0.14);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playTransformFanfare(): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const notes = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0, 1174.66];
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.075;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.9);
    });
  }

  public playFirework(): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const base = PENTATONIC_NOTES[Math.floor(Math.random() * PENTATONIC_NOTES.length)] * 2;
    [base, base * 1.25, base * 1.5].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.03;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.96, t + 0.35);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  public speakSentence(text: string, _tokens?: SyllableToken[]): void {
    // Learning Hub: the Hub's recorded voice first (../voice/), the tablet voice only if the pack doesn't have the line
    hubStop();
    void hubSay(text).then((played) => { if (!played) this.speakSentenceTablet(text); });
  }

  private speakSentenceTablet(text: string): void {
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = 0.84;
      utter.pitch = 1.04;
      utter.volume = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const enVoice =
        voices.find((v) => v.lang === 'en-US' && /natural|google|samantha|aria|jenny/i.test(v.name)) ||
        voices.find((v) => v.lang.startsWith('en-US')) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (enVoice) {
        utter.voice = enVoice;
      }
      window.speechSynthesis.speak(utter);
    } catch {
      // Safe no-op in headless environments without speechSynthesis
    }
  }

  public stopSpeech(): void {
    hubStop();
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore
    }
  }
}
