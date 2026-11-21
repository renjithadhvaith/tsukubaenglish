/* 🎵 Little Number World — Gentle, Child-Friendly Sound Effects
   - Reuses existing shared AudioContext (lib/voicepack.ts) and soft critter/SFX clips (public/sfx/critters/*.mp3)
   - Strict anti-overlap throttle so rapid toddler tapping never stacks harshly
   - Ducks softly whenever Kokoro af_heart voice narration is speaking
   - Respects audio on/off and volume settings */

import { sharedAudio, vpBusy } from '../lib/voicepack';

const CRITTER_BASE = '/sfx/critters/';
const clipCache = new Map<string, Promise<AudioBuffer | null>>();

let sfxEnabled = true;
let sfxVolume = 0.6; // gentle default volume for toddlers & classrooms
let lastPlayedAt = 0;
let activeNode: AudioBufferSourceNode | null = null;

export function setNwSfxEnabled(on: boolean): void {
  sfxEnabled = on;
  if (!on) stopNwSfx();
}

export function setNwSfxVolume(v: number): void {
  sfxVolume = Math.max(0, Math.min(1, v));
}

export function getNwSfxVolume(): number {
  return sfxVolume;
}

export function stopNwSfx(): void {
  if (activeNode) {
    try {
      activeNode.stop();
    } catch {
      /* already stopped */
    }
    activeNode = null;
  }
}

function effectiveGain(base: number): number {
  if (!sfxEnabled || sfxVolume <= 0) return 0;
  // Duck SFX softly if Kokoro voice narration is currently speaking
  const voiceDuck = vpBusy() ? 0.35 : 1;
  return base * sfxVolume * voiceDuck;
}

function canTrigger(minGapMs = 130): boolean {
  if (!sfxEnabled || sfxVolume <= 0 || typeof window === 'undefined') return false;
  const now = performance.now();
  if (now - lastPlayedAt < minGapMs) return false;
  lastPlayedAt = now;
  return true;
}

function loadClip(key: string): Promise<AudioBuffer | null> {
  const cached = clipCache.get(key);
  if (cached) return cached;
  const ac = sharedAudio();
  if (!ac || typeof fetch === 'undefined') return Promise.resolve(null);
  const p = fetch(`${CRITTER_BASE}${key}.mp3`)
    .then((r) => (r.ok ? r.arrayBuffer() : null))
    .then((ab) =>
      ab
        ? new Promise<AudioBuffer | null>((res) => {
            try {
              ac.decodeAudioData(ab, (buf) => res(buf), () => res(null));
            } catch {
              res(null);
            }
          })
        : null,
    )
    .catch(() => null);
  clipCache.set(key, p);
  return p;
}

function playClip(key: string, opts?: { gain?: number; rate?: number; maxSec?: number }): void {
  const ac = sharedAudio();
  const gainVal = effectiveGain(opts?.gain ?? 0.45);
  if (!ac || gainVal <= 0) return;

  void loadClip(key).then((buf) => {
    if (!buf || !sfxEnabled) return;
    try {
      if (ac.state !== 'running') void ac.resume().catch(() => {});
      stopNwSfx();
      const src = ac.createBufferSource();
      src.buffer = buf;
      if (opts?.rate) src.playbackRate.value = opts.rate;

      const g = ac.createGain();
      const now = ac.currentTime;
      const dur = Math.min(buf.duration / (opts?.rate ?? 1), opts?.maxSec ?? 1.4);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(gainVal, now + 0.02);
      g.gain.setValueAtTime(gainVal, Math.max(now + 0.03, now + dur - 0.12));
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(g);
      g.connect(ac.destination);
      activeNode = src;
      src.onended = () => {
        if (activeNode === src) activeNode = null;
      };
      src.start(now);
      src.stop(now + dur + 0.03);
    } catch {
      /* ignore audio errors */
    }
  });
}

function playTone(freq: number, dur: number, type: OscillatorType, gainBase: number, delay = 0, slideTo?: number): void {
  const ac = sharedAudio();
  const gVal = effectiveGain(gainBase);
  if (!ac || gVal <= 0) return;
  try {
    if (ac.state !== 'running') void ac.resume().catch(() => {});
    const t = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gVal, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  } catch {
    /* ignore */
  }
}

/** a soft puff of steam (filtered noise), for the choo-choo chuffs */
function playChuff(gainBase: number, delay = 0, dur = 0.16): void {
  const ac = sharedAudio();
  const gVal = effectiveGain(gainBase);
  if (!ac || gVal <= 0) return;
  try {
    if (ac.state !== 'running') void ac.resume().catch(() => {});
    const t = ac.currentTime + delay;
    const n = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, n, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ac.createBufferSource(); src.buffer = buf;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.8;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gVal, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp); bp.connect(g); g.connect(ac.destination);
    src.start(t); src.stop(t + dur + 0.02);
  } catch {
    /* ignore */
  }
}

export const nwSfx = {
  /** 🚂 21 Nov 2026: "Choo-choo!" — a soft steam-whistle chord twice, then chuff-chuff-chuff as the train runs off */
  chooChoo(): void {
    if (!canTrigger(400)) return;
    for (const [at, len] of [[0, 0.34], [0.42, 0.5]] as const) {
      playTone(587.33, len, 'triangle', 0.12, at, 554.37);
      playTone(739.99, len, 'triangle', 0.1, at, 698.46);
      playTone(880, len, 'sine', 0.08, at, 830.61);
    }
    for (let i = 0; i < 6; i++) playChuff(0.22 - i * 0.025, 1.0 + i * 0.22);
  },


  /** Cheerful, gentle wooden toy train whistle ("toot-toot!") when train starts */
  trainStart(): void {
    if (!canTrigger(320)) return;
    // Warm two-note toy wooden whistle chord (C5+E5, then G5) — soft & friendly
    playTone(523.25, 0.22, 'triangle', 0.2, 0);
    playTone(659.25, 0.22, 'sine', 0.14, 0);
    playTone(587.33, 0.28, 'triangle', 0.2, 0.24, 659.25);
    playTone(783.99, 0.28, 'sine', 0.14, 0.24);
  },

  /** Gentle chug-chug puff when a coach clicks into place or train moves */
  trainChug(): void {
    if (!canTrigger(180)) return;
    playTone(220, 0.09, 'triangle', 0.16, 0, 175);
    playTone(260, 0.09, 'triangle', 0.13, 0.1, 210);
  },

  /** Soft bell + happy whistle when the train journey finishes */
  trainFinish(): void {
    if (!canTrigger(350)) return;
    playClip('bell', { gain: 0.42, maxSec: 1.1 });
    playTone(659.25, 0.18, 'triangle', 0.16, 0.18);
    playTone(783.99, 0.26, 'triangle', 0.18, 0.36);
  },

  /** Soft wooden bounce tap when touching a coach (stays brief so Kokoro number is crystal clear) */
  coachBounce(): void {
    if (!canTrigger(140)) return;
    playTone(440, 0.09, 'sine', 0.16, 0, 587.33);
  },

  /** Cute, gentle baby animal reaction (higher playback rate = friendly baby cub / bunny / calf!) */
  animalHappy(animal: 'rabbit' | 'elephant' | 'lion'): void {
    if (!canTrigger(260)) return;
    if (animal === 'lion') {
      // Friendly baby lion cub purr-roar (higher pitch & gentle volume — never scary!)
      playClip('lion', { gain: 0.34, rate: 1.42, maxSec: 0.95 });
    } else if (animal === 'elephant') {
      playClip('elephant', { gain: 0.36, rate: 1.25, maxSec: 0.95 });
    } else {
      playClip('rabbit', { gain: 0.42, rate: 1.1, maxSec: 0.9 });
    }
  },

  /** Gentle crunch/yum when dropping a treat into the basket */
  feedCrunch(): void {
    if (!canTrigger(150)) return;
    playClip('crunch', { gain: 0.35, maxSec: 0.45 });
  },

  /** Satisfying gentle balloon pop */
  pop(): void {
    if (!canTrigger(110)) return;
    playClip('pop', { gain: 0.42, maxSec: 0.35 });
  },

  /** Soft sparkle / discovery chime when counting or finding an object */
  discover(): void {
    if (!canTrigger(130)) return;
    playTone(587.33, 0.11, 'sine', 0.16, 0, 880);
  },

  /** Cheerful little success sound for correct answers */
  success(): void {
    if (!canTrigger(260)) return;
    playTone(523.25, 0.14, 'triangle', 0.18, 0);
    playTone(659.25, 0.14, 'triangle', 0.18, 0.11);
    playTone(783.99, 0.24, 'triangle', 0.2, 0.22);
  },

  /** Very soft neutral tap (already-counted item or gentle retry) */
  softTap(): void {
    if (!canTrigger(130)) return;
    playTone(340, 0.07, 'sine', 0.12, 0, 300);
  },
};
