import Phaser from 'phaser';

export type SfxKey = 'chime' | 'step' | 'ripple' | 'swirl' | 'bump' | 'celebration';

export class AudioController {
  private scene: Phaser.Scene;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private bgmStarted = false;
  private lastSwirlTime = 0;
  private lastBumpTime = 0;
  private lastSpokenText = '';
  private preferredVoice: SpeechSynthesisVoice | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.initVoices();
  }

  private initVoices(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pickVoice = () => {
      try {
        const voices = window.speechSynthesis.getVoices();
        if (!voices || voices.length === 0) return;
        // Prefer friendly en-US voices
        const enUs = voices.filter((v) => v.lang.toLowerCase().startsWith('en-us'));
        this.preferredVoice =
          enUs.find((v) => /samantha|google us english|aria|jenny|zira|natural/i.test(v.name)) ||
          enUs[0] ||
          voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
          null;
      } catch {
        // Ignore voice lookup errors in restricted environments
      }
    };

    pickVoice();
    try {
      window.speechSynthesis.onvoiceschanged = pickVoice;
    } catch {
      // Ignore
    }
  }

  public unlockAndStartBgm(): void {
    try {
      const soundMgr = this.scene.sound as Phaser.Sound.WebAudioSoundManager;
      if (soundMgr?.context && soundMgr.context.state === 'suspended') {
        soundMgr.context.resume().catch(() => {});
      }
    } catch {
      // Ignore
    }

    if (!this.bgmStarted && this.scene.cache.audio.exists('bgm')) {
      this.bgmStarted = true;
      try {
        this.bgm = this.scene.sound.add('bgm', {
          loop: true,
          volume: this.muted ? 0 : 0.34,
        });
        this.bgm.play();
      } catch {
        this.bgmStarted = false;
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.scene.sound.mute = this.muted;
    if (this.muted) this.stopVoice();
    return this.muted;
  }

  public playSfx(key: SfxKey, volumeScale = 1): void {
    if (this.muted) return;
    const now = this.scene.time.now;
    if (key === 'swirl') {
      if (now - this.lastSwirlTime < 260) return;
      this.lastSwirlTime = now;
    } else if (key === 'bump') {
      if (now - this.lastBumpTime < 220) return;
      this.lastBumpTime = now;
    }

    const soundKey = `sfx_${key}`;
    if (!this.scene.cache.audio.exists(soundKey)) return;

    const baseVol: Record<SfxKey, number> = {
      chime: 0.58,
      step: 0.48,
      ripple: 0.34,
      swirl: 0.22,
      bump: 0.28,
      celebration: 0.62,
    };

    try {
      this.scene.sound.play(soundKey, {
        volume: Math.min(1, baseVol[key] * volumeScale),
        rate: key === 'ripple' ? 0.94 + Math.random() * 0.14 : 1.0,
      });
    } catch {
      // Ignore audio playback errors
    }
  }

  /* ⛵ Learning Hub (Dec 2026): instructions use the Hub's American voice (Kokoro af_heart) from ../voice/,
     one clip per sentence ("Go under the bridge." then "Then stop next to the frog."); the tablet voice for any
     line the pack doesn't have yet. Same key rule (vkey) and padding as the Hub's own player. */
  private vIdx: { packs: string[]; lines: Record<string, number[]> } | null = null;
  private vIdxP: Promise<unknown> | null = null;
  private vPacks = new Map<number, Promise<AudioBuffer | null>>();
  private vCtx: AudioContext | null = null;
  private vSrc: AudioBufferSourceNode | null = null;
  private vTok = 0;

  /* 7 Dec 2026: ../voice/trims.json, as in the Hub's player (skip a carrier click at the start of a short clip) */
  private vTrims: Record<string, number[]> = {};
  private vTrimsAsked = false;
  private vkey(t: string): string {
    t = String(t || '').trim();
    return t.replace(/[\u2018\u2019\u02BC`]/g, "'").replace(/[\u201C\u201D"]/g, '').toLowerCase()
      .replace(/[^a-z0-9'?]+/g, ' ').replace(/\s+\?/g, '?').replace(/\s+/g, ' ').trim();
  }
  private voiceIndex(): Promise<unknown> {
    if (!this.vIdxP) this.vIdxP = fetch('../voice/index.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null)).then((j) => { this.vIdx = j && j.lines ? j : null; }).catch(() => null);
    if (!this.vTrimsAsked) {
      this.vTrimsAsked = true;
      void fetch('../voice/trims.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null))
        .then((t) => { if (t && t.trims) this.vTrims = t.trims; }).catch(() => null);
    }
    return this.vIdxP;
  }
  private ctx(): AudioContext | null {
    try {
      const sm = this.scene.sound as Phaser.Sound.WebAudioSoundManager;
      if (sm?.context) return sm.context;
      if (!this.vCtx) this.vCtx = new AudioContext();
      return this.vCtx;
    } catch { return null; }
  }
  private pack(i: number): Promise<AudioBuffer | null> {
    if (!this.vPacks.has(i)) {
      const ac = this.ctx();
      this.vPacks.set(i, fetch('../voice/' + this.vIdx!.packs[i]).then((r) => r.arrayBuffer())
        .then((b) => (ac ? ac.decodeAudioData(b) : null)).catch(() => null));
    }
    return this.vPacks.get(i)!;
  }
  private tablet(t: string): Promise<void> {
    return new Promise((ok) => {
      try {
        const u = new SpeechSynthesisUtterance(t);
        u.lang = 'en-US'; u.rate = 0.88;
        if (this.preferredVoice) u.voice = this.preferredVoice;
        u.onend = () => ok(); u.onerror = () => ok();
        window.speechSynthesis.speak(u);
        setTimeout(ok, 6000);
      } catch { ok(); }
    });
  }
  private async one(t: string, my: number): Promise<void> {
    await this.voiceIndex();
    const L = this.vIdx && this.vIdx.lines[this.vkey(t)];
    const ac = this.ctx();
    if (L && ac && ac.state !== 'running') {
      await Promise.race([ac.resume().catch(() => {}), new Promise((r) => setTimeout(r, 400))]);
    }
    if (L && ac && ac.state === 'running') {
      const buf = await Promise.race([this.pack(L[0]), new Promise<null>((r) => setTimeout(() => r(null), 6000))]);
      if (my !== this.vTok) return;
      if (buf) {
        return new Promise<void>((ok) => {
          const src = ac.createBufferSource(), g = ac.createGain();
          src.buffer = buf; src.connect(g); g.connect(ac.destination);
          let fin = false; const end = () => { if (!fin) { fin = true; ok(); } };
          src.onended = end; this.vSrc = src;
          const tr = this.vTrims[this.vkey(t)];
          const cut = tr && tr[0] === L[0] && tr[1] === L[1] ? tr[2] : 0;
          if (cut) {
            const t0 = ac.currentTime + 0.08;
            g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(1.15, t0 + 0.008);
            src.start(t0, (L[1] + cut) / 1000, (L[2] - cut + 200) / 1000);
          } else {
            g.gain.value = 1.15;
            src.start(0, Math.max(0, (L[1] - 80) / 1000), (L[2] + 200) / 1000);
          }
          setTimeout(end, L[2] + 1400); // never hang if the end is not reported
        });
      }
    }
    if (my !== this.vTok) return;
    return this.tablet(t);
  }
  private stopVoice(): void {
    this.vTok++;
    try { this.vSrc?.stop(); } catch { /* ignore */ }
    this.vSrc = null;
    try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
  }

  public speak(text: string): void {
    this.lastSpokenText = text;
    if (this.muted) return;
    this.stopVoice();
    const my = this.vTok;
    const parts = text.split(/(?<=[.!?])\s+/).filter(Boolean);
    void (async () => {
      try { this.bgm && (this.bgm as any).setVolume?.(0.12); } catch { /* ignore */ }
      for (const p of parts) {
        if (my !== this.vTok) break;
        await this.one(p, my);
        await new Promise((r) => setTimeout(r, 220));
      }
      try { if (my === this.vTok && this.bgm && !this.muted) (this.bgm as any).setVolume?.(0.34); } catch { /* ignore */ }
    })();
  }

  public replaySpeech(): void {
    if (this.lastSpokenText) {
      this.speak(this.lastSpokenText);
    }
  }

  public destroy(): void {
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = null;
    }
    this.stopVoice();
  }
}
