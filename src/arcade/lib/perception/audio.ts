/* 🔊 Shared Web Audio playback for Alphabet Perception games (clean, slow-motion, radio band-pass + crackle, pink noise).
   Uses only the 30 checked Kokoro clips in stimuli.json (public/perception/*.mp3).
   Reports real performance.now() sound start/end times from AudioContext so RT is measured from audio onset. */
import STIM from './stimuli.json';
import type { Condition, Stimulus } from './engine';

export const STIMULI = STIM as Stimulus[];
export const STIM_BY_ID: Record<string, Stimulus> = Object.fromEntries(STIMULI.map(s => [s.id, s]));

let AC: AudioContext | null = null;
const BUF: Record<string, AudioBuffer> = {};
let PINK_BUF: AudioBuffer | null = null;
let CRACKLE_BUF: AudioBuffer | null = null;

function getAC(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as any).webkitAudioContext;
  if (!Ctor) return null;
  if (!AC) AC = new Ctor();
  if (AC && AC.state === 'suspended' && typeof AC.resume === 'function') {
    void AC.resume().catch(() => {});
  }
  return AC;
}

/** Decode all 30 stimuli once into AudioBuffers. */
export async function loadAllStimuli(onPct?: (p: number) => void): Promise<void> {
  const ac = getAC();
  if (!ac) { onPct?.(1); return; }
  let done = 0;
  await Promise.all(
    STIMULI.map(async s => {
      if (!BUF[s.id]) {
        const r = await fetch(s.src);
        BUF[s.id] = await ac.decodeAudioData(await r.arrayBuffer());
      }
      onPct?.(++done / STIMULI.length);
    }),
  );
}

/** Reset cached AudioContext & buffers (helpful for isolated unit tests). */
export function resetAudioCache(): void {
  AC = null;
  PINK_BUF = null;
  CRACKLE_BUF = null;
  for (const k of Object.keys(BUF)) delete BUF[k];
}

function makeDistortionCurve(amount = 18): Float32Array {
  const n = 256;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

function getPinkNoiseBuffer(ac: AudioContext): AudioBuffer | null {
  if (PINK_BUF) return PINK_BUF;
  if (typeof ac.createBuffer !== 'function') return null;
  const sr = ac.sampleRate || 44100;
  const len = Math.floor(sr * 1.6);
  const buf = ac.createBuffer(1, len, sr);
  const out = buf.getChannelData(0);
  // Paul Kellet's refined pink-noise filter (steady, warm, non-harsh)
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
    b6 = white * 0.115926;
  }
  PINK_BUF = buf;
  return buf;
}

function getCrackleBuffer(ac: AudioContext): AudioBuffer | null {
  if (CRACKLE_BUF) return CRACKLE_BUF;
  if (typeof ac.createBuffer !== 'function') return null;
  const sr = ac.sampleRate || 44100;
  const len = Math.floor(sr * 1.4);
  const buf = ac.createBuffer(1, len, sr);
  const out = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const r = Math.random();
    // Sparse soft radio pops + faint hiss bed
    out[i] = (r > 0.996 ? (Math.random() * 2 - 1) * 0.22 : (Math.random() * 2 - 1) * 0.018);
  }
  CRACKLE_BUF = buf;
  return buf;
}

export type PlayOpts = {
  rate?: number;
  channel?: Condition['channel'];
  lead?: number;
};

/**
 * Play one stimulus clip through Web Audio.
 * Supports:
 *  - channel: 'clean' (direct), 'radio' (300–3000 Hz bandpass + light waveshaper crackle),
 *             'noise' (clean clip over steady generated pink noise).
 *  - rate: playbackRate (e.g. 0.75 for slow-motion practice compare).
 * Returns real performance.now() timestamps for onset & offset.
 */
export function playStimulus(id: string, opts: PlayOpts = {}): { start: number; end: number } {
  const ac = getAC();
  const b = BUF[id];
  const now = performance.now();
  if (!ac || !b) return { start: now, end: now + (STIM_BY_ID[id]?.dur || 400) };

  const rate = opts.rate ?? 1;
  const channel = opts.channel ?? 'clean';
  const lead = opts.lead ?? 0.05;
  const t0 = ac.currentTime + lead;
  const durSec = b.duration / rate;

  const src = ac.createBufferSource();
  src.buffer = b;
  if (src.playbackRate && typeof src.playbackRate.value === 'number') {
    src.playbackRate.value = rate;
  }

  if (channel === 'radio' && typeof ac.createBiquadFilter === 'function') {
    // Band-pass ~300–3000 Hz (fc ≈ 1150 Hz, Q ≈ 0.85) + light waveshaper warmth + subtle crackle
    const hp = ac.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 300;
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3000;
    let tail: AudioNode = lp;
    src.connect(hp);
    hp.connect(lp);
    if (typeof ac.createWaveShaper === 'function') {
      const ws = ac.createWaveShaper();
      ws.curve = makeDistortionCurve(14);
      ws.oversample = '2x';
      lp.connect(ws);
      tail = ws;
    }
    if (typeof ac.createGain === 'function') {
      const g = ac.createGain();
      g.gain.value = 1.05;
      tail.connect(g);
      g.connect(ac.destination);
    } else {
      tail.connect(ac.destination);
    }
    // Subtle radio crackle bed around the clip
    const cb = getCrackleBuffer(ac);
    if (cb && typeof ac.createGain === 'function') {
      const csrc = ac.createBufferSource();
      csrc.buffer = cb;
      const cbp = ac.createBiquadFilter();
      cbp.type = 'bandpass';
      cbp.frequency.value = 1800;
      cbp.Q.value = 1.0;
      const cg = ac.createGain();
      cg.gain.value = 0.25;
      csrc.connect(cbp);
      cbp.connect(cg);
      cg.connect(ac.destination);
      csrc.start(Math.max(0, t0 - 0.04));
      if (typeof csrc.stop === 'function') csrc.stop(t0 + durSec + 0.12);
    }
  } else if (channel === 'noise') {
    src.connect(ac.destination);
    const pb = getPinkNoiseBuffer(ac);
    if (pb && typeof ac.createGain === 'function') {
      const nsrc = ac.createBufferSource();
      nsrc.buffer = pb;
      const ng = ac.createGain();
      ng.gain.value = 0.42;
      nsrc.connect(ng);
      ng.connect(ac.destination);
      nsrc.start(Math.max(0, t0 - 0.08));
      if (typeof nsrc.stop === 'function') nsrc.stop(t0 + durSec + 0.16);
    }
  } else {
    src.connect(ac.destination);
  }

  src.start(t0);
  const start = now + (lead + ((ac as any).outputLatency || 0)) * 1000;
  return { start, end: start + durSec * 1000 };
}
