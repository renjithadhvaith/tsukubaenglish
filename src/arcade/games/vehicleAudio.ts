/* 🚛🎵 Little Explorer World — Vehicle Sound Effects & Playful Toddler Music (Dec 2026).
   Pure Web Audio synthesizer (0 KB external audio required) + automatic upgrade to
   Colab MusicGen loop (/tsunagi/vehicles/music-loop.mp3) when present. */

export type VehicleId =
  | 'dump-truck'
  | 'bulldozer'
  | 'ambulance'
  | 'police-car'
  | 'monster-truck'
  | 'crane'
  | 'tow-truck'
  | 'train'
  | 'fire-truck'
  | 'excavator'
  | 'garbage-truck'
  | 'school-bus'
  | 'helicopter'
  | 'rocket';

let ctx: AudioContext | null = null;
function getCtx(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  ac: AudioContext,
  type: OscillatorType,
  f0: number,
  f1: number,
  start: number,
  dur: number,
  vol = 0.14,
) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f0, start);
  if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), start + dur);
  gain.gain.setValueAtTime(0.001, start);
  gain.gain.linearRampToValueAtTime(vol, start + Math.min(0.03, dur * 0.2));
  gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

/** Play an authentic, cheerful toddler-friendly vehicle sound effect. */
export function playVehicleSfx(id: VehicleId): void {
  const ac = getCtx();
  if (!ac) return;
  const t = ac.currentTime + 0.01;

  switch (id) {
    case 'dump-truck':
      // Diesel rumble + friendly backing beep-beep!
      tone(ac, 'sawtooth', 85, 62, t, 0.35, 0.09);
      tone(ac, 'sine', 960, 960, t + 0.36, 0.14, 0.12);
      tone(ac, 'sine', 960, 960, t + 0.56, 0.14, 0.12);
      break;
    case 'bulldozer':
      // Heavy chug-chug-chug diesel engine + blade push
      tone(ac, 'sawtooth', 72, 90, t, 0.14, 0.11);
      tone(ac, 'sawtooth', 72, 95, t + 0.16, 0.14, 0.11);
      tone(ac, 'sawtooth', 78, 115, t + 0.32, 0.24, 0.12);
      break;
    case 'ambulance':
      // Classic hi-lo wee-ooo wee-ooo siren
      tone(ac, 'triangle', 780, 780, t, 0.24, 0.14);
      tone(ac, 'triangle', 585, 585, t + 0.24, 0.24, 0.14);
      tone(ac, 'triangle', 780, 780, t + 0.48, 0.24, 0.14);
      tone(ac, 'triangle', 585, 585, t + 0.72, 0.24, 0.12);
      break;
    case 'police-car':
      // Punchy rising whoop-whoop siren
      tone(ac, 'sine', 520, 1120, t, 0.22, 0.14);
      tone(ac, 'sine', 520, 1180, t + 0.26, 0.24, 0.14);
      tone(ac, 'sine', 1120, 620, t + 0.54, 0.26, 0.11);
      break;
    case 'monster-truck':
      // Big V8 VROOOOM + giant bouncy boing!
      tone(ac, 'sawtooth', 65, 190, t, 0.34, 0.13);
      tone(ac, 'sawtooth', 190, 95, t + 0.34, 0.2, 0.1);
      tone(ac, 'sine', 240, 620, t + 0.46, 0.24, 0.15);
      break;
    case 'crane':
      // Smooth hydraulic lift sweep + bright star chime
      tone(ac, 'triangle', 220, 480, t, 0.42, 0.1);
      tone(ac, 'sine', 880, 880, t + 0.44, 0.14, 0.13);
      tone(ac, 'sine', 1175, 1175, t + 0.58, 0.22, 0.13);
      break;
    case 'tow-truck':
      // Dual-tone friendly truck air horn (HONK-HONK!)
      tone(ac, 'sawtooth', 290, 290, t, 0.18, 0.09);
      tone(ac, 'sawtooth', 365, 365, t, 0.18, 0.09);
      tone(ac, 'sawtooth', 290, 290, t + 0.25, 0.28, 0.1);
      tone(ac, 'sawtooth', 365, 365, t + 0.25, 0.28, 0.1);
      break;
    case 'train':
      // Warm 2-tone steam whistle CHOO-CHOO!
      tone(ac, 'triangle', 440, 440, t, 0.26, 0.13);
      tone(ac, 'triangle', 554, 554, t, 0.26, 0.1);
      tone(ac, 'triangle', 440, 440, t + 0.34, 0.36, 0.13);
      tone(ac, 'triangle', 554, 554, t + 0.34, 0.36, 0.1);
      break;
    case 'fire-truck':
      // Sweeping fire siren + bright bell chimes
      tone(ac, 'sine', 600, 1280, t, 0.32, 0.14);
      tone(ac, 'sine', 1280, 620, t + 0.32, 0.32, 0.13);
      tone(ac, 'triangle', 1480, 1480, t + 0.1, 0.12, 0.1);
      tone(ac, 'triangle', 1480, 1480, t + 0.42, 0.12, 0.1);
      break;
    case 'excavator':
      // Hydraulic scoop down + heavy digger chug + scoop up
      tone(ac, 'triangle', 340, 160, t, 0.26, 0.12);
      tone(ac, 'sawtooth', 82, 118, t + 0.26, 0.24, 0.11);
      tone(ac, 'triangle', 180, 420, t + 0.5, 0.24, 0.11);
      break;
    case 'garbage-truck':
      // Compactor crunch + triple backing beep!
      tone(ac, 'sawtooth', 95, 68, t, 0.24, 0.1);
      tone(ac, 'sine', 1040, 1040, t + 0.28, 0.11, 0.11);
      tone(ac, 'sine', 1040, 1040, t + 0.44, 0.11, 0.11);
      tone(ac, 'sine', 1040, 1040, t + 0.6, 0.11, 0.11);
      break;
    case 'school-bus':
      // Cheerful dual-tone bus horn beep-beep!
      tone(ac, 'triangle', 420, 420, t, 0.16, 0.14);
      tone(ac, 'triangle', 525, 525, t, 0.16, 0.12);
      tone(ac, 'triangle', 420, 420, t + 0.22, 0.22, 0.14);
      tone(ac, 'triangle', 525, 525, t + 0.22, 0.22, 0.12);
      break;
    case 'helicopter':
      // Rhythmic chopper rotor whup-whup-whup-whup!
      for (let i = 0; i < 6; i++) {
        tone(ac, 'triangle', 120 + i * 14, 78, t + i * 0.1, 0.08, 0.13);
      }
      break;
    case 'rocket':
      // Exciting ascending countdown whoosh + high chime!
      tone(ac, 'sawtooth', 90, 420, t, 0.55, 0.11);
      tone(ac, 'sine', 523, 1046, t + 0.3, 0.42, 0.12);
      break;
  }
}

/** Bright rainbow xylophone note for A–Z alphabet tiles */
const XYLO_SCALE = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25];
export function playXyloNote(index: number): void {
  const ac = getCtx();
  if (!ac) return;
  const f = XYLO_SCALE[index % XYLO_SCALE.length] ?? 440;
  tone(ac, 'sine', f, f, ac.currentTime + 0.01, 0.26, 0.16);
  tone(ac, 'triangle', f * 2, f * 2, ac.currentTime + 0.01, 0.12, 0.05);
}

/* ---------- Playful Toddler Background Music (Colab MP3 or built-in toy marimba loop) ---------- */
const COLAB_MUSIC_URL = '/tsunagi/vehicles/music-loop.mp3';
// Cheerful C-major bouncy nursery groove (note Hz, 0 = rest)
const MELODY = [
  523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 0,
  587.33, 659.25, 783.99, 523.25, 659.25, 587.33, 523.25, 0,
  783.99, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 0,
  659.25, 783.99, 659.25, 587.33, 523.25, 523.25, 523.25, 0,
];
const BASS = [
  261.63, 0, 196.0, 0, 220.0, 0, 196.0, 0,
  174.61, 0, 196.0, 0, 261.63, 0, 196.0, 0,
];

let musicTimer: number | null = null;
let musicAudio: HTMLAudioElement | null = null;
let musicStep = 0;

export function stopExplorerMusic(): void {
  if (musicTimer !== null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
  if (musicAudio) {
    try {
      musicAudio.pause();
      musicAudio.currentTime = 0;
    } catch { /* ignore */ }
    musicAudio = null;
  }
}

export function startExplorerMusic(): void {
  stopExplorerMusic();
  const startSynth = () => {
    musicStep = 0;
    const tick = () => {
      const ac = getCtx();
      if (!ac) return;
      const t = ac.currentTime + 0.02;
      const m = MELODY[musicStep % MELODY.length] ?? 0;
      const b = BASS[musicStep % BASS.length] ?? 0;
      if (m > 0) tone(ac, 'sine', m, m, t, 0.22, 0.075);
      if (b > 0) tone(ac, 'triangle', b, b, t, 0.24, 0.055);
      musicStep += 1;
    };
    tick();
    musicTimer = window.setInterval(tick, 270);
  };

  // Try Colab-generated MusicGen loop first; fall back cleanly to built-in toy marimba
  try {
    const a = new Audio(COLAB_MUSIC_URL);
    a.loop = true;
    a.volume = 0.28;
    musicAudio = a;
    a.onerror = () => {
      if (musicAudio === a) {
        musicAudio = null;
        startSynth();
      }
    };
    const p = a.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (musicAudio === a) {
          musicAudio = null;
          startSynth();
        }
      });
    }
  } catch {
    startSynth();
  }
}
