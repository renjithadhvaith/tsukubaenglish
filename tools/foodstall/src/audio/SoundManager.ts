import Phaser from 'phaser';
import { hubSay, hubStop } from '../hubvoice';

export type SfxKey =
  | 'sfx_drop'
  | 'sfx_wobble'
  | 'sfx_crash'
  | 'sfx_coin'
  | 'sfx_success'
  | 'sfx_customer'
  | 'sfx_firework'
  | 'sfx_click';

export class SoundManager {
  private scene: Phaser.Scene;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private audioUnlocked = false;
  public musicMuted = false;
  public speechEnabled = true;
  private preferredVoice: SpeechSynthesisVoice | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.initVoices();
  }

  private initVoices(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pick = () => {
      try {
        const voices = window.speechSynthesis.getVoices();
        if (!voices || voices.length === 0) return;
        // Prefer friendly en-US voices
        this.preferredVoice =
          voices.find((v) => v.lang === 'en-US' && /google|samantha|aria|jenny|zira/i.test(v.name)) ||
          voices.find((v) => v.lang === 'en-US') ||
          voices.find((v) => v.lang.startsWith('en')) ||
          null;
      } catch {
        // Ignore speech API errors in headless browsers
      }
    };
    pick();
    try {
      window.speechSynthesis.onvoiceschanged = pick;
    } catch {
      // Ignore
    }
  }

  public unlockAndStartBgm(): void {
    if (this.audioUnlocked) {
      if (this.bgm && !this.musicMuted && !this.bgm.isPlaying) {
        this.bgm.play();
      }
      return;
    }
    this.audioUnlocked = true;
    try {
      if (this.scene.sound && 'context' in this.scene.sound) {
        const ctx = (this.scene.sound as Phaser.Sound.WebAudioSoundManager).context;
        if (ctx && ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
      }
      if (this.scene.cache.audio.exists('festival_bgm')) {
        this.bgm = this.scene.sound.add('festival_bgm', {
          loop: true,
          volume: 0.24,
        });
        if (!this.musicMuted) {
          this.bgm.play();
        }
      }
    } catch {
      // Ignore autoplay errors
    }
  }

  public toggleMusic(): boolean {
    this.musicMuted = !this.musicMuted;
    if (this.bgm) {
      if (this.musicMuted) {
        this.bgm.pause();
      } else if (this.bgm.isPaused) {
        this.bgm.resume();
      } else {
        this.bgm.play();
      }
    }
    return !this.musicMuted;
  }

  public toggleSpeech(): boolean {
    this.speechEnabled = !this.speechEnabled;
    if (!this.speechEnabled) {
      this.stopSpeech();
    }
    return this.speechEnabled;
  }

  public playSfx(key: SfxKey, volume = 0.65, rate = 1.0): void {
    if (!this.audioUnlocked) return;
    try {
      if (this.scene.cache.audio.exists(key)) {
        this.scene.sound.play(key, { volume, rate });
      }
    } catch {
      // Ignore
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

  public speak(text: string, options?: { rate?: number; pitch?: number; onEnd?: () => void }): void {
    if (!this.speechEnabled) {
      options?.onEnd?.();
      return;
    }
    // Learning Hub (Dec 2026): the American voice pack (Kokoro) first; the tablet voice only for a line it doesn't have
    this.stopSpeech();
    void hubSay(text).then((played) => {
      if (played) { options?.onEnd?.(); return; }
      this.tabletSpeak(text, options);
    });
  }

  private tabletSpeak(text: string, options?: { rate?: number; pitch?: number; onEnd?: () => void }): void {
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        options?.onEnd?.();
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = options?.rate ?? 0.92; // Clear, kid-friendly pace
      utter.pitch = options?.pitch ?? 1.08;
      utter.volume = 1.0;
      if (this.preferredVoice) {
        utter.voice = this.preferredVoice;
      }
      if (options?.onEnd) {
        utter.onend = () => options.onEnd?.();
        utter.onerror = () => options.onEnd?.();
      }
      window.speechSynthesis.speak(utter);
    } catch {
      options?.onEnd?.();
    }
  }

  public destroy(): void {
    this.stopSpeech();
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = null;
    }
  }
}
