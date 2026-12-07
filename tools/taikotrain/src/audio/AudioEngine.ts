import { hubSay, hubStop } from '../hubvoice';
/**
 * Web Audio API synthesizer + festival BGM loop + en-US speechSynthesis manager.
 * Unlocks safely on the first user gesture and never throws in headless browsers.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private musicEnabled = true;
  private unlocked = false;
  private speechFallbackTimer: number | null = null;

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
          this.noiseBuffer = this.createNoiseBuffer(this.ctx);
        } catch {
          this.ctx = null;
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.bgmAudio) {
      try {
        const audio = new Audio('assets/audio/festival_bgm.mp3');
        audio.loop = true;
        audio.volume = 0.34;
        this.bgmAudio = audio;
      } catch {
        this.bgmAudio = null;
      }
    }
    this.unlocked = true;
    if (this.musicEnabled && this.bgmAudio) {
      this.bgmAudio.play().catch(() => {});
    }
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (!this.bgmAudio) return;
    if (enabled && this.unlocked) {
      this.bgmAudio.play().catch(() => {});
    } else {
      this.bgmAudio.pause();
    }
  }

  public toggleMusic(): boolean {
    this.setMusicEnabled(!this.musicEnabled);
    return this.musicEnabled;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.4);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /** Deep tactile Odaiko BOOM when the player hits the huge taiko drum */
  public playTaikoBoom(strength = 1.0): void {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const gainScale = Math.min(1.2, Math.max(0.4, strength));

    // 1. Sub-bass skin resonance (132Hz -> 46Hz)
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(132, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.085);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.38);

    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(0.75 * gainScale, now + 0.006);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(oscGain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.44);

    // 2. Woody barrel overtone (triangle 210Hz -> 95Hz)
    const body = this.ctx.createOscillator();
    const bodyGain = this.ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(215, now);
    body.frequency.exponentialRampToValueAtTime(92, now + 0.14);
    bodyGain.gain.setValueAtTime(0.001, now);
    bodyGain.gain.linearRampToValueAtTime(0.32 * gainScale, now + 0.005);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    body.connect(bodyGain).connect(this.ctx.destination);
    body.start(now);
    body.stop(now + 0.22);

    // 3. Crisp bachi-on-leather attack slap
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(650, now);
      filter.Q.setValueAtTime(1.4, now);
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.45 * gainScale, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      noise.connect(filter).connect(nGain).connect(this.ctx.destination);
      noise.start(now);
      noise.stop(now + 0.07);
    }
  }

  /** Steady matsuri rhythm beat (soft shime-daiko / hyoshigi wooden clapper) */
  public playBeatTick(beatIndex: number): void {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const isDownbeat = beatIndex === 0;
    const isActionBeat = beatIndex === 3;

    // Soft rhythmic taiko pulse
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = isActionBeat ? 'triangle' : 'sine';
    const startFreq = isActionBeat ? 260 : isDownbeat ? 155 : 195;
    const endFreq = isActionBeat ? 140 : isDownbeat ? 72 : 105;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.08);

    const vol = isActionBeat ? 0.22 : isDownbeat ? 0.26 : 0.14;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);

    // Subtle hyoshigi wooden click on beat 2 & 4
    if (beatIndex === 1 || beatIndex === 3) {
      const clack = this.ctx.createOscillator();
      const cGain = this.ctx.createGain();
      clack.type = 'square';
      clack.frequency.setValueAtTime(beatIndex === 3 ? 1320 : 1040, now);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1600, now);
      bp.Q.setValueAtTime(4, now);
      cGain.gain.setValueAtTime(0.07, now);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      clack.connect(bp).connect(cGain).connect(this.ctx.destination);
      clack.start(now);
      clack.stop(now + 0.04);
    }
  }

  /** Satisfying coupling clunk + bright golden chime when two cars link! */
  public playLinkSnap(): void {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    // Metallic clunk
    const clunk = this.ctx.createOscillator();
    const cGain = this.ctx.createGain();
    clunk.type = 'triangle';
    clunk.frequency.setValueAtTime(340, now);
    clunk.frequency.exponentialRampToValueAtTime(110, now + 0.07);
    cGain.gain.setValueAtTime(0.32, now);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    clunk.connect(cGain).connect(this.ctx.destination);
    clunk.start(now);
    clunk.stop(now + 0.1);

    // Rising pentatonic bell sparkle (E5 -> G#5 -> B5)
    const notes = [659.25, 830.61, 987.77];
    notes.forEach((freq, i) => {
      if (!this.ctx) return;
      const t = now + 0.04 + i * 0.055;
      const bell = this.ctx.createOscillator();
      const bGain = this.ctx.createGain();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(freq, t);
      bGain.gain.setValueAtTime(0.001, t);
      bGain.gain.linearRampToValueAtTime(0.18, t + 0.01);
      bGain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      bell.connect(bGain).connect(this.ctx.destination);
      bell.start(t);
      bell.stop(t + 0.34);
    });
  }

  /** Soft positive bell when correctly leaving non-linking words apart */
  public playSeparateOk(): void {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25];
    notes.forEach((freq, i) => {
      if (!this.ctx) return;
      const t = now + i * 0.065;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.27);
    });
  }

  /** Gentle, encouraging wooden boing for mistakes */
  public playGentleWobble(): void {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.linearRampToValueAtTime(215, now + 0.11);
    osc.frequency.linearRampToValueAtTime(245, now + 0.22);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  /** Firework pop + soft crackle */
  public playFireworkPop(): void {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    const pop = this.ctx.createOscillator();
    const pGain = this.ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(190, now);
    pop.frequency.exponentialRampToValueAtTime(55, now + 0.14);
    pGain.gain.setValueAtTime(0.2, now);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    pop.connect(pGain).connect(this.ctx.destination);
    pop.start(now);
    pop.stop(now + 0.18);

    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1400, now);
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.14, now + 0.02);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      noise.connect(hp).connect(nGain).connect(this.ctx.destination);
      noise.start(now + 0.02);
      noise.stop(now + 0.3);
    }
  }

  /** Warm steam-train whistle toot-toot on phrase completion */
  public playTrainWhistle(): void {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const toots = [
      { start: 0, dur: 0.16 },
      { start: 0.21, dur: 0.3 },
    ];
    for (const toot of toots) {
      for (const freq of [523.25, 659.25, 783.99]) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + toot.start);
        gain.gain.setValueAtTime(0.001, now + toot.start);
        gain.gain.linearRampToValueAtTime(0.07, now + toot.start + 0.02);
        gain.gain.exponentialRampToValueAtTime(
          0.001,
          now + toot.start + toot.dur
        );
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(now + toot.start);
        osc.stop(now + toot.start + toot.dur + 0.02);
      }
    }
  }

  /** Gentle bell tap when touching a hanging chochin lantern */
  public playLanternChime(): void {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const freqs = [880, 1046.5, 1174.66, 1318.5];
    const freq = freqs[Math.floor(Math.random() * freqs.length)];
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  /** Speak an English phrase naturally at a slightly slow learner-friendly rate */
  public speakPhrase(text: string, onDone?: () => void): void {
    if (this.speechFallbackTimer !== null) {
      window.clearTimeout(this.speechFallbackTimer);
      this.speechFallbackTimer = null;
    }

    const doneOnce = (() => {
      let called = false;
      return () => {
        if (called) return;
        called = true;
        if (this.speechFallbackTimer !== null) {
          window.clearTimeout(this.speechFallbackTimer);
          this.speechFallbackTimer = null;
        }
        onDone?.();
      };
    })();

    // Always schedule a safety fallback in case speechSynthesis isn't available or doesn't fire onend
    const estMs = Math.max(2600, Math.min(5000, text.length * 120 + 1500));
    this.speechFallbackTimer = window.setTimeout(doneOnce, estMs);

    // Learning Hub: the Hub's recorded voice first (../voice/); the tablet voice only if the pack doesn't have the phrase
    hubStop();
    void hubSay(text).then((played) => {
      if (played) doneOnce();
      else this.speakPhraseTablet(text, doneOnce);
    });
  }

  private speakPhraseTablet(text: string, doneOnce: () => void): void {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'en-US';
        utter.rate = 0.87;
        utter.pitch = 1.02;
        const voices = window.speechSynthesis.getVoices();
        const enVoice =
          voices.find((v) => v.lang === 'en-US' && /natural|google|samantha|aria/i.test(v.name)) ||
          voices.find((v) => v.lang.startsWith('en-US')) ||
          voices.find((v) => v.lang.startsWith('en'));
        if (enVoice) utter.voice = enVoice;
        utter.onend = doneOnce;
        utter.onerror = doneOnce;
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // Fallback timer will handle completion
    }
  }
}
