import { hubSay, hubStop, hubUnlock } from './hubvoice';
/**
 * Synthesized Web Audio API soundtrack, rhythm percussion, SFX, and
 * en-US SpeechSynthesis voice controller for Sound Wave Surf.
 * Zero external audio dependencies — works reliably offline and on classroom TVs.
 */

const PENTATONIC_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]; // C5 D5 E5 G5 A5 C6

// Lush chill-tropical / synthwave chord progression (Fmaj7 -> G6 -> Em7 -> Am9)
const CHORD_PROGRESSION = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 329.63], // G6
  [164.81, 196.0, 246.94, 293.66], // Em7
  [220.0, 261.63, 329.63, 493.88], // Am9
];

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  public muted = false;
  private musicTimer = 0;
  private chordStep = 0;
  private arpStep = 0;
  private jumpNoteIndex = 0;
  private unlocked = false;
  private speaking = false;
  private speechFallbackTimer: number | null = null;

  public unlock(): void {
    hubUnlock(); // Learning Hub voice: wake its audio inside the tap
    if (this.unlocked && this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.28;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.72;
      this.sfxGain.connect(this.masterGain);

      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
      this.unlocked = true;

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // Safe fallback if Web Audio is blocked
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.85, this.ctx.currentTime, 0.04);
    }
    if (mute) {
      this.stopSpeech();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 1.5;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /**
   * Advances the chill-tropical / synthwave ambient music loop.
   * Call once per frame with `dt` and `nightProgress` (0 = golden hour, 1 = night).
   */
  public updateMusic(dt: number, nightProgress: number, duckForSpeech: boolean): void {
    if (!this.ctx || !this.musicGain || this.muted || this.ctx.state !== 'running') return;

    const targetMusicVol = duckForSpeech ? 0.11 : 0.27;
    this.musicGain.gain.setTargetAtTime(targetMusicVol, this.ctx.currentTime, 0.12);

    this.musicTimer += dt;
    const stepDur = 0.42; // Relaxed chill groove
    if (this.musicTimer >= stepDur) {
      this.musicTimer -= stepDur;
      this.triggerMusicStep(nightProgress);
    }
  }

  private triggerMusicStep(nightProgress: number): void {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const chord = CHORD_PROGRESSION[this.chordStep % CHORD_PROGRESSION.length];

    // On beat 0 of every 8-step bar, play warm pad / Rhodes chord
    if (this.arpStep % 8 === 0) {
      this.chordStep = (this.chordStep + 1) % CHORD_PROGRESSION.length;
      const nextChord = CHORD_PROGRESSION[this.chordStep];
      nextChord.forEach((freq, i) => {
        if (!this.ctx || !this.musicGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        // Sunset = warm Rhodes sine/triangle; Night = dreamy detuned synthwave pad
        osc.type = nightProgress > 0.55 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        if (nightProgress > 0.4) {
          osc.detune.setValueAtTime((i % 2 === 0 ? 1 : -1) * 6 * nightProgress, now);
        }

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(950 + (1 - nightProgress) * 650, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 3.2);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);

        osc.start(now);
        osc.stop(now + 3.3);
      });
    }

    // Gentle tropical marimba / synth pluck arpeggio on select steps
    if (this.arpStep % 2 === 0) {
      const noteFreq = chord[(this.arpStep / 2) % chord.length] * 2;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = nightProgress > 0.55 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(noteFreq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.45);

      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.48);
    }

    this.arpStep = (this.arpStep + 1) % 8;
  }

  /**
   * Plays the rhythm beat percussion:
   * - Stressed syllable = warm resonant drum kick + mellow woodblock accent
   * - Unstressed syllable = soft shaker / gentle tick
   */
  public playBeat(stressed: boolean, isCountIn = false): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;

    if (isCountIn) {
      // Soft wooden rim click for count-in
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.08);
      return;
    }

    if (stressed) {
      // Warm resonant drum kick
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.14);

      gain.gain.setValueAtTime(0.42, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.24);

      // Warm marimba/tom overtone for clarity on stressed beats
      const tone = this.ctx.createOscillator();
      const tGain = this.ctx.createGain();
      tone.type = 'triangle';
      tone.frequency.setValueAtTime(293.66, now); // D4
      tGain.gain.setValueAtTime(0.16, now);
      tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      tone.connect(tGain);
      tGain.connect(this.sfxGain);
      tone.start(now);
      tone.stop(now + 0.16);
    } else {
      // Soft shaker / gentle ocean tick on unstressed syllable
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(4200, now);
        filter.Q.setValueAtTime(2.5, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        src.start(now);
        src.stop(now + 0.075);
      }
    }
  }

  /**
   * Joyful musical note / sparkle chime when jumping on a BIG stressed wave.
   */
  public playJumpChime(perfect: boolean): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;

    const baseFreq = PENTATONIC_NOTES[this.jumpNoteIndex % PENTATONIC_NOTES.length];
    this.jumpNoteIndex += 1;

    const notes = perfect ? [baseFreq, baseFreq * 1.25, baseFreq * 1.5] : [baseFreq, baseFreq * 1.25];

    notes.forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t0 = now + i * 0.045;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t0);

      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(perfect ? 0.24 : 0.17, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + (perfect ? 0.55 : 0.36));

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t0);
      osc.stop(t0 + 0.58);
    });
  }

  /**
   * Soft, cute water splash when tapping early/late or on a small wave.
   * Never harsh or buzzery!
   */
  public playSoftSplash(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;

    // Soft filtered water whoosh
    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + 0.24);
      filter.Q.setValueAtTime(1.2, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 0.3);
    }

    // Playful water droplet "bloop"
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.14);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  /**
   * Celebratory ascending star fanfare after each sentence.
   */
  public playSummaryFanfare(stars: number): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = stars >= 3 ? [523.25, 659.25, 783.99, 1046.5] : stars === 2 ? [523.25, 659.25, 783.99] : [523.25, 659.25];

    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const t0 = now + idx * 0.11;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.22, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.65);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t0);
      osc.stop(t0 + 0.68);
    });
  }

  /**
   * Shimmering firework pop + sparkle chime for the night finale.
   */
  public playFireworkBurst(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1200, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 0.38);
    }

    const freq = PENTATONIC_NOTES[Math.floor(Math.random() * PENTATONIC_NOTES.length)] * 1.5;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.48);
  }

  /**
   * Subtle highlight chime during Listen First phase when speechSynthesis is muted or unavailable.
   */
  public playListenPulse(stressed: boolean): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(stressed ? 587.33 : 392.0, now);
    gain.gain.setValueAtTime(stressed ? 0.09 : 0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (stressed ? 0.22 : 0.1));
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public isSpeaking(): boolean {
    return this.speaking;
  }

  public stopSpeech(): void {
    hubStop();
    this.speaking = false;
    if (this.speechFallbackTimer !== null) {
      window.clearTimeout(this.speechFallbackTimer);
      this.speechFallbackTimer = null;
    }
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore
    }
  }

  /**
   * Speaks the English sentence aloud using the browser's en-US speechSynthesis voice.
   * Always invokes `onDone` reliably even in headless browsers where speechSynthesis has no voices.
   */
  public speakSentence(text: string, fallbackDurationMs: number, onDone?: () => void): void {
    this.stopSpeech();
    this.speaking = true;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      this.speaking = false;
      if (this.speechFallbackTimer !== null) {
        window.clearTimeout(this.speechFallbackTimer);
        this.speechFallbackTimer = null;
      }
      if (onDone) onDone();
    };

    // Always arm a safe fallback timer so headless browsers or silent devices never hang
    this.speechFallbackTimer = window.setTimeout(finish, fallbackDurationMs);

    if (this.muted) return;
    // Learning Hub (Dec 2026): the American voice pack (Kokoro) first; the tablet voice only for a sentence it doesn't have
    void hubSay(text).then((played) => {
      if (played) { window.setTimeout(finish, 180); return; }
      this.tabletSay(text, finish);
    });
  }

  private tabletSay(text: string, finish: () => void): void {
    if (this.muted || !('speechSynthesis' in window)) return;
    try {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = 0.88; // Clear, friendly speed for ages 10-15
      utter.pitch = 1.04;

      const voices = window.speechSynthesis.getVoices();
      const enUSVoice =
        voices.find((v) => v.lang === 'en-US' && /natural|google|samantha|aria|jenny/i.test(v.name)) ||
        voices.find((v) => v.lang === 'en-US') ||
        voices.find((v) => v.lang.startsWith('en'));
      if (enUSVoice) {
        utter.voice = enUSVoice;
      }

      utter.onend = () => {
        // Let the visual wave highlight finish if it's still running, or finish shortly after
        window.setTimeout(finish, 180);
      };
      utter.onerror = () => {
        // Fallback timer will handle completion
      };

      window.speechSynthesis.speak(utter);
    } catch {
      // Fallback timer will handle completion
    }
  }
}
