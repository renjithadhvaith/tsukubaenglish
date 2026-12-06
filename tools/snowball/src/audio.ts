import { Howl, Howler } from 'howler';
import { hubSay, hubStop } from './hubvoice';

export class AudioManager {
  private bgm: Howl;
  private rollLoop: Howl;
  private chimes: Howl[] = [];
  private snowPuff: Howl;
  private snowmanPop: Howl;
  private fireworkTwinkle: Howl;
  private uiClick: Howl;

  private unlocked = false;
  private muted = false;
  private rollPlaying = false;
  private bgmBaseVol = 0.24;
  private bgmDuckTimer = 0;

  constructor() {
    this.bgm = new Howl({
      src: ['assets/audio/winter_bgm.mp3'],
      loop: true,
      volume: this.bgmBaseVol,
    });

    this.rollLoop = new Howl({
      src: ['assets/audio/snow_roll_loop.mp3'],
      loop: true,
      volume: 0.0,
    });

    for (let i = 1; i <= 6; i++) {
      this.chimes.push(
        new Howl({
          src: [`assets/audio/chime_${i}.mp3`],
          volume: 0.55,
        })
      );
    }

    this.snowPuff = new Howl({
      src: ['assets/audio/snow_puff.mp3'],
      volume: 0.45,
    });

    this.snowmanPop = new Howl({
      src: ['assets/audio/snowman_pop.mp3'],
      volume: 0.55,
    });

    this.fireworkTwinkle = new Howl({
      src: ['assets/audio/firework_twinkle.mp3'],
      volume: 0.34,
    });

    this.uiClick = new Howl({
      src: ['assets/audio/ui_click.mp3'],
      volume: 0.4,
    });

    // Warm up speech synthesis voice list if available
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
      }
    } catch {
      // Ignore in restricted environments
    }
  }

  public unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        void Howler.ctx.resume();
      }
      if (!this.bgm.playing()) {
        this.bgm.play();
      }
    } catch {
      // Ignore audio autoplay issues
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(muted);
    if (muted) {
      this.stopSpeech();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public update(dt: number, rollSpeedRatio: number): void {
    if (this.bgmDuckTimer > 0) {
      this.bgmDuckTimer = Math.max(0, this.bgmDuckTimer - dt);
      const targetVol = this.bgmDuckTimer > 0 ? this.bgmBaseVol * 0.35 : this.bgmBaseVol;
      this.bgm.volume(targetVol);
    }

    if (!this.unlocked || this.muted) {
      if (this.rollPlaying) {
        this.rollLoop.volume(0);
      }
      return;
    }

    const clamped = Math.max(0, Math.min(1, rollSpeedRatio));
    if (clamped > 0.05) {
      if (!this.rollPlaying) {
        this.rollLoop.play();
        this.rollPlaying = true;
      }
      this.rollLoop.volume(clamped * 0.26);
      this.rollLoop.rate(0.85 + clamped * 0.35);
    } else if (this.rollPlaying) {
      this.rollLoop.volume(0);
    }
  }

  public playChime(index: number): void {
    if (!this.unlocked || this.muted) return;
    const chime = this.chimes[index % this.chimes.length];
    chime?.play();
  }

  public playSnowPuff(): void {
    if (!this.unlocked || this.muted) return;
    this.snowPuff.play();
  }

  public playSnowmanPop(): void {
    if (!this.unlocked || this.muted) return;
    this.snowmanPop.play();
  }

  public playFireworkTwinkle(): void {
    if (!this.unlocked || this.muted) return;
    this.fireworkTwinkle.play();
  }

  public playClick(): void {
    if (!this.unlocked || this.muted) return;
    this.uiClick.play();
  }

  public stopSpeech(): void {
    hubStop();
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Safe no-op
    }
  }

  public speakEnglish(text: string): void {
    if (this.muted || !text) return;
    // Learning Hub: the American voice pack first, the tablet voice only for a sentence it doesn't have
    this.stopSpeech();
    this.bgmDuckTimer = 3.2;
    void hubSay(text).then((played) => {
      if (played) { this.bgmDuckTimer = 0.2; return; }
      this.tabletSpeak(text);
    });
  }

  private tabletSpeak(text: string): void {
    if (this.muted || !text) return;
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const synth = window.speechSynthesis;
      synth.cancel();

      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = 0.9;
      utter.pitch = 1.05;
      utter.volume = 1.0;

      const voices = synth.getVoices();
      const preferred =
        voices.find((v) => v.lang === 'en-US' && /natural|samantha|aria|google/i.test(v.name)) ||
        voices.find((v) => v.lang === 'en-US') ||
        voices.find((v) => v.lang.startsWith('en'));
      if (preferred) {
        utter.voice = preferred;
      }

      // Gently duck BGM while reading aloud
      this.bgmDuckTimer = 3.2;
      utter.onend = () => {
        this.bgmDuckTimer = 0.2;
      };
      utter.onerror = () => {
        this.bgmDuckTimer = 0.2;
      };

      synth.speak(utter);
    } catch {
      // Safe no-op in browsers without Web Speech API
    }
  }
}
