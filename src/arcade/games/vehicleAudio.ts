/* 🚛🎵 Little Explorer World — Vehicle Sound Effects & 3-Track Kids Music Jukebox (Dec 2026).
   Vehicle sounds: cartoon Web Audio recipes (Dec 5 2026, see below). Music: Colab MusicGen MP3 loops
   (/tsunagi/vehicles/music-*.mp3) with the built-in synth as a fallback. */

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

export type MusicTrack = 'parade' | 'groove' | 'space';

export const MUSIC_TRACKS: { id: MusicTrack; label: string; emoji: string }[] = [
  { id: 'parade', emoji: '🎵', label: 'Sunny Parade' },
  { id: 'groove', emoji: '🥁', label: 'Truck Bounce' },
  { id: 'space', emoji: '🌟', label: 'Starlight' },
];

import { sharedAudio } from '../lib/voicepack';
import { getQuiet } from '../lib/sfx';

let ctx: AudioContext | null = null;
function getCtx(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    if (!ctx) ctx = sharedAudio(); /* the same audio engine as the voice (two engines made old tablets stutter) */
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state !== 'running') void ctx.resume().catch(() => { /* needs a tap */ });
    return ctx;
  } catch {
    return null;
  }
}

/** where a sound goes: the music/xylophone go straight out; vehicle sounds go through their own bus (below) */
let out: AudioNode | null = null;
function dest(ac: AudioContext): AudioNode {
  return out ?? ac.destination;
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
  gain.connect(dest(ac));
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

/* ---------- 🎪 Cartoon vehicle sounds (Dec 5 2026) ----------
   Made fresh in Web Audio, like the kids' vehicle videos on YouTube: a real-sounding siren or horn first
   (so children learn what the vehicle really sounds like), then a funny cartoon tag (boing, slide whistle,
   aooga horn, burp, kazoo…). The old AudioLDM2 clips (sfx-*.mp3) didn't match their vehicles, so they are
   no longer used. Each new tap stops the last sound, so fast taps never pile up. */

/** a held note whose pitch follows a list of [time, Hz] points (sirens, whistles) */
function glide(ac: AudioContext, type: OscillatorType, pts: [number, number][], start: number, vol: number, lp = 0) {
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  const first = pts[0] ?? [0, 440];
  const last = pts[pts.length - 1] ?? first;
  o.frequency.setValueAtTime(first[1], start + first[0]);
  for (const [t, f] of pts.slice(1)) o.frequency.linearRampToValueAtTime(f, start + t);
  g.gain.setValueAtTime(0.0001, start + first[0]);
  g.gain.linearRampToValueAtTime(vol, start + first[0] + 0.04);
  g.gain.setValueAtTime(vol, start + last[0] - 0.06);
  g.gain.linearRampToValueAtTime(0.0001, start + last[0]);
  let node: AudioNode = o;
  if (lp > 0) {
    const f = ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = lp;
    o.connect(f);
    node = f;
  }
  node.connect(g);
  g.connect(dest(ac));
  o.start(start + first[0]);
  o.stop(start + last[0] + 0.05);
  return o;
}

let noiseBuf: AudioBuffer | null = null;
function noiseBuffer(ac: AudioContext): AudioBuffer {
  if (noiseBuf && noiseBuf.sampleRate === ac.sampleRate) return noiseBuf;
  const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  noiseBuf = b;
  return b;
}
/** filtered noise: steam, air brakes, rocket roar, crunches */
function hiss(ac: AudioContext, start: number, dur: number, vol: number, type: BiquadFilterType, f0: number, f1 = f0, q = 0.8) {
  const s = ac.createBufferSource();
  s.buffer = noiseBuffer(ac);
  s.loop = true;
  const f = ac.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, start);
  if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), start + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(vol, start + Math.min(0.05, dur * 0.3));
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  s.connect(f);
  f.connect(g);
  g.connect(dest(ac));
  s.start(start);
  s.stop(start + dur + 0.05);
}
/** a rumbling engine: a low buzz that wobbles (putt-putt-putt), revving from f0 to f1 */
function engine(ac: AudioContext, start: number, dur: number, f0: number, f1: number, vol: number, wobble = 14) {
  const o = ac.createOscillator();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(f0, start);
  o.frequency.exponentialRampToValueAtTime(f1, start + dur);
  const lfo = ac.createOscillator();
  lfo.frequency.value = wobble;
  const lg = ac.createGain();
  lg.gain.value = vol * 0.6;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(vol, start + 0.06);
  g.gain.setValueAtTime(vol, start + dur - 0.12);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  lfo.connect(lg);
  lg.connect(g.gain);
  const f = ac.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 700;
  o.connect(f);
  f.connect(g);
  g.connect(dest(ac));
  o.start(start);
  lfo.start(start);
  o.stop(start + dur + 0.05);
  lfo.stop(start + dur + 0.05);
}
/** a metal bell: "kan!" (fire-truck bell, crane ding) */
function bell(ac: AudioContext, start: number, f: number, vol: number) {
  [1, 2.76, 5.4].forEach((m, i) => tone(ac, 'sine', f * m, f * m, start, 0.6 - i * 0.15, vol / (i + 1)));
}
/** cartoon spring: boing! */
function boing(ac: AudioContext, start: number, vol = 0.16) {
  const o = glide(ac, 'sine', [[0, 180], [0.08, 520], [0.5, 260]], start, vol);
  const v = ac.createOscillator();
  v.frequency.value = 22;
  const vg = ac.createGain();
  vg.gain.value = 60;
  v.connect(vg);
  vg.connect(o.frequency);
  v.start(start);
  v.stop(start + 0.55);
}
/** slide whistle: wheee! (up) or wooo (down) */
function slide(ac: AudioContext, start: number, up = true, dur = 0.45, vol = 0.12) {
  glide(ac, 'sine', up ? [[0, 500], [dur, 1700]] : [[0, 1600], [dur, 450]], start, vol);
}
/** old car horn: a-OO-ga! */
function aooga(ac: AudioContext, start: number, vol = 0.12) {
  glide(ac, 'sawtooth', [[0, 210], [0.12, 210], [0.42, 330], [0.62, 330]], start, vol, 1400);
  glide(ac, 'square', [[0, 105], [0.12, 105], [0.42, 165], [0.62, 165]], start, vol * 0.5, 900);
}
/** a two-note "meep meep" cartoon honk */
function meep(ac: AudioContext, start: number, f = 620, vol = 0.12) {
  glide(ac, 'square', [[0, f], [0.13, f * 1.05]], start, vol, 2200);
  glide(ac, 'square', [[0.2, f], [0.36, f * 1.06]], start, vol, 2200);
}
/** reversing beeps */
function beeps(ac: AudioContext, start: number, n = 3, f = 1050, vol = 0.1) {
  for (let i = 0; i < n; i++) tone(ac, 'square', f, f, start + i * 0.22, 0.12, vol);
}

let bus: GainNode | null = null;
let busUntil = 0;

function playSynthVehicleSfx(id: VehicleId): void {
  const ac = getCtx();
  if (!ac) return;
  /* fade the last vehicle sound out quickly, then start a fresh bus */
  if (bus && ac.currentTime < busUntil) {
    try {
      bus.gain.cancelScheduledValues(ac.currentTime);
      bus.gain.setTargetAtTime(0, ac.currentTime, 0.03);
    } catch { /* ignore */ }
  }
  const b = ac.createGain();
  b.gain.value = (getQuiet() ? 0.45 : 1) * 1.15;
  b.connect(ac.destination);
  bus = b;
  out = b;
  const t = ac.currentTime + 0.02;
  let end = 1.6;

  try {
    switch (id) {
      case 'police-car': {
        /* American wail, then a "whoop-whoop" yelp, then a goofy slide-whistle "wheee" */
        glide(ac, 'square', [[0, 620], [0.55, 1350], [1.05, 640]], t, 0.07, 2600);
        glide(ac, 'sine', [[0, 620], [0.55, 1350], [1.05, 640]], t, 0.09);
        glide(ac, 'square', [[1.1, 700], [1.25, 1500], [1.3, 700], [1.45, 1500], [1.5, 700]], t, 0.06, 2600);
        slide(ac, t + 1.55, true, 0.35, 0.1);
        end = 2;
        break;
      }
      case 'ambulance': {
        /* Japanese "pii-poo pii-poo" (like the real ones in Tsukuba), then a silly "woo-hoo" */
        for (let i = 0; i < 2; i++) {
          glide(ac, 'square', [[i * 0.9, 960], [i * 0.9 + 0.42, 960]], t, 0.06, 3000);
          glide(ac, 'square', [[i * 0.9 + 0.45, 770], [i * 0.9 + 0.87, 770]], t, 0.06, 3000);
        }
        glide(ac, 'sine', [[1.85, 400], [2.0, 800], [2.1, 600], [2.3, 1000]], t, 0.12);
        end = 2.45;
        break;
      }
      case 'fire-truck': {
        /* air horn BWAAMP + "kan kan kan" bell + a slow wailing siren */
        glide(ac, 'sawtooth', [[0, 185], [0.45, 180]], t, 0.09, 1200);
        glide(ac, 'sawtooth', [[0, 233], [0.45, 228]], t, 0.07, 1200);
        bell(ac, t + 0.5, 1180, 0.12);
        bell(ac, t + 0.72, 1180, 0.12);
        bell(ac, t + 0.94, 1180, 0.12);
        glide(ac, 'sine', [[1.15, 380], [1.75, 1150], [2.3, 500]], t, 0.12);
        end = 2.4;
        break;
      }
      case 'train': {
        /* steam whistle "choo-choo!" (a 3-note chord with a puff of steam), then chugga-chugga */
        for (const k of [0, 0.42]) {
          for (const f of [440, 554, 659]) glide(ac, 'triangle', [[k, f * 0.97], [k + 0.08, f], [k + 0.34, f]], t, 0.07);
          hiss(ac, t + k, 0.34, 0.05, 'bandpass', 2400, 2400, 1.2);
        }
        for (let i = 0; i < 6; i++) hiss(ac, t + 0.9 + i * (0.16 - i * 0.012), 0.1, 0.16, 'bandpass', 900, 500, 1.5);
        end = 1.85;
        break;
      }
      case 'school-bus': {
        /* "meep meep!", the doors go "pssshh", then a happy "ding ding" */
        meep(ac, t, 560, 0.11);
        hiss(ac, t + 0.5, 0.55, 0.16, 'highpass', 3000, 1800);
        bell(ac, t + 1.15, 1568, 0.07);
        bell(ac, t + 1.32, 1976, 0.07);
        end = 1.8;
        break;
      }
      case 'dump-truck': {
        /* engine rumble, reversing beeps, then the rocks tumble out: crash! */
        engine(ac, t, 0.6, 55, 75, 0.12);
        beeps(ac, t + 0.55, 3, 1040, 0.08);
        for (let i = 0; i < 7; i++) hiss(ac, t + 1.25 + i * 0.06 + Math.random() * 0.03, 0.14, 0.14, 'lowpass', 900 - i * 60);
        end = 1.9;
        break;
      }
      case 'garbage-truck': {
        /* beep-beep-beep, a crunchy munch, and a big cartoon BURP */
        beeps(ac, t, 3, 1040, 0.08);
        for (let i = 0; i < 4; i++) hiss(ac, t + 0.75 + i * 0.12, 0.09, 0.15, 'bandpass', 1400, 900, 2);
        const o = glide(ac, 'sawtooth', [[1.35, 120], [1.75, 70]], t, 0.14, 500);
        const v = ac.createOscillator();
        v.frequency.value = 28;
        const vg = ac.createGain();
        vg.gain.value = 18;
        v.connect(vg);
        vg.connect(o.frequency);
        v.start(t + 1.35);
        v.stop(t + 1.8);
        end = 1.95;
        break;
      }
      case 'bulldozer': {
        /* clanky diesel chug that revs up, then a "clank-clonk" and a boing */
        engine(ac, t, 1.0, 45, 95, 0.13, 9);
        tone(ac, 'square', 330, 300, t + 1.0, 0.08, 0.08);
        tone(ac, 'square', 250, 220, t + 1.12, 0.1, 0.08);
        boing(ac, t + 1.3, 0.13);
        end = 1.9;
        break;
      }
      case 'monster-truck': {
        /* VROOM VROOM! big revs, a jump (slide whistle up), and a bouncy landing */
        engine(ac, t, 0.4, 50, 140, 0.15, 22);
        engine(ac, t + 0.42, 0.5, 60, 190, 0.16, 26);
        slide(ac, t + 0.95, true, 0.35, 0.11);
        hiss(ac, t + 1.32, 0.25, 0.2, 'lowpass', 220, 90);
        boing(ac, t + 1.38, 0.14);
        end = 1.95;
        break;
      }
      case 'crane': {
        /* click-click-click ratchet going up, up, up… then "ding!" */
        for (let i = 0; i < 9; i++) tone(ac, 'square', 1800 + i * 90, 1800 + i * 90, t + i * 0.1, 0.025, 0.06);
        slide(ac, t + 0.1, true, 0.85, 0.05);
        bell(ac, t + 1.0, 1568, 0.12);
        end = 1.65;
        break;
      }
      case 'tow-truck': {
        /* a-OO-ga horn, then the winch pulls: rrr-rrr-rrr */
        aooga(ac, t);
        for (let i = 0; i < 6; i++) tone(ac, 'sawtooth', 140 + i * 8, 120 + i * 8, t + 0.75 + i * 0.1, 0.07, 0.07);
        end = 1.5;
        break;
      }
      case 'excavator': {
        /* hydraulic whirr, a "scoop" whoosh, and a munchy "nom!" boing */
        glide(ac, 'sawtooth', [[0, 160], [0.5, 320], [0.6, 300]], t, 0.07, 900);
        hiss(ac, t + 0.1, 0.5, 0.05, 'bandpass', 900, 1600, 2);
        hiss(ac, t + 0.65, 0.3, 0.12, 'lowpass', 600, 200);
        glide(ac, 'sine', [[1.0, 300], [1.1, 180]], t, 0.13);
        boing(ac, t + 1.2, 0.12);
        end = 1.8;
        break;
      }
      case 'helicopter': {
        /* whup-whup-whup rotors getting faster, and a "wheee!" lift-off */
        for (let i = 0; i < 12; i++) {
          const k = i * (0.12 - i * 0.004);
          hiss(ac, t + k, 0.07, 0.2, 'lowpass', 420, 260, 1);
          tone(ac, 'sine', 70, 55, t + k, 0.06, 0.08);
        }
        slide(ac, t + 1.15, true, 0.45, 0.1);
        end = 1.75;
        break;
      }
      case 'rocket': {
        /* countdown bleeps 3-2-1, a roaring whoosh up into space, and a twinkle */
        [0, 0.3, 0.6].forEach((k, i) => tone(ac, 'square', 880, 880, t + k, 0.1, i === 2 ? 0.1 : 0.07));
        hiss(ac, t + 0.9, 1.1, 0.24, 'lowpass', 200, 4200, 0.7);
        glide(ac, 'sawtooth', [[0.9, 60], [2.0, 420]], t, 0.07, 800);
        [1568, 2093, 2637].forEach((f, i) => tone(ac, 'sine', f, f, t + 2.0 + i * 0.08, 0.25, 0.06));
        end = 2.4;
        break;
      }
    }
  } finally {
    out = null;
  }
  busUntil = t + end;
}

/** Play a funny, toddler-friendly vehicle sound: a real-sounding siren/horn + a cartoon tag (Web Audio, no files). */
export function playVehicleSfx(id: VehicleId): void {
  playSynthVehicleSfx(id);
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

/* ---------- 3-Track Playful Toddler Music Jukebox (Colab MusicGen MP3 or built-in synth) ---------- */
const TRACK_CFG: Record<MusicTrack, { stepMs: number; melody: number[]; bass: number[]; wave: OscillatorType }> = {
  parade: {
    stepMs: 270,
    wave: 'sine',
    melody: [
      523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 0,
      587.33, 659.25, 783.99, 523.25, 659.25, 587.33, 523.25, 0,
      783.99, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 0,
      659.25, 783.99, 659.25, 587.33, 523.25, 523.25, 523.25, 0,
    ],
    bass: [261.63, 0, 196.0, 0, 220.0, 0, 196.0, 0, 174.61, 0, 196.0, 0, 261.63, 0, 196.0, 0],
  },
  groove: {
    stepMs: 220,
    wave: 'triangle',
    melody: [
      349.23, 0, 440.0, 523.25, 698.46, 0, 587.33, 523.25,
      440.0, 523.25, 587.33, 0, 523.25, 440.0, 392.0, 0,
      349.23, 440.0, 523.25, 698.46, 783.99, 698.46, 587.33, 0,
      523.25, 587.33, 523.25, 440.0, 349.23, 0, 349.23, 0,
    ],
    bass: [174.61, 174.61, 0, 130.81, 174.61, 0, 196.0, 0, 174.61, 0, 130.81, 130.81, 174.61, 0, 196.0, 0],
  },
  space: {
    stepMs: 320,
    wave: 'sine',
    melody: [
      523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 0,
      587.33, 783.99, 880.0, 1174.66, 1046.5, 880.0, 783.99, 0,
    ],
    bass: [196.0, 0, 261.63, 0, 220.0, 0, 261.63, 0],
  },
};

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

export function startExplorerMusic(track: MusicTrack = 'parade'): void {
  stopExplorerMusic();
  const cfg = TRACK_CFG[track] ?? TRACK_CFG.parade;
  const startSynth = () => {
    musicStep = 0;
    const tick = () => {
      const ac = getCtx();
      if (!ac) return;
      const t = ac.currentTime + 0.02;
      const m = cfg.melody[musicStep % cfg.melody.length] ?? 0;
      const b = cfg.bass[musicStep % cfg.bass.length] ?? 0;
      if (m > 0) tone(ac, cfg.wave, m, m, t, 0.2, 0.075);
      if (b > 0) tone(ac, 'triangle', b, b, t, 0.22, 0.055);
      if (track === 'groove' && musicStep % 4 === 0) {
        tone(ac, 'sine', 135, 55, t, 0.09, 0.08);
      }
      musicStep += 1;
    };
    tick();
    musicTimer = window.setInterval(tick, cfg.stepMs);
  };

  try {
    const a = new Audio(`/tsunagi/vehicles/music-${track}.mp3`);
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
