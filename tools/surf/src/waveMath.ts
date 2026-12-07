import { ParsedSyllable } from './types';

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface SkyPalette {
  zenith: RGB;
  midSky: RGB;
  horizon: RGB;
  sunCore: RGB;
  sunHalo: RGB;
  cloudLight: RGB;
  cloudShadow: RGB;
  mountainFar: RGB;
  mountainNear: RGB;
  waterTop: RGB;
  waterMid: RGB;
  waterDeep: RGB;
  waveCrest: RGB;
  waveGlow: RGB;
  foam: RGB;
  starAlpha: number;
  moonAlpha: number;
  sunAlpha: number;
  lighthouseBeam: number;
  biolumAlpha: number;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerpRGB(a: RGB, b: RGB, t: number): RGB {
  return {
    r: Math.round(lerp(a.r, b.r, t)),
    g: Math.round(lerp(a.g, b.g, t)),
    b: Math.round(lerp(a.b, b.b, t)),
  };
}

export function rgbStr(c: RGB, alpha = 1): string {
  if (alpha >= 0.999) {
    return `rgb(${c.r}, ${c.g}, ${c.b})`;
  }
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha.toFixed(3)})`;
}

// 3 curated Alto's-Odyssey-inspired palettes: Golden Hour -> Twilight -> Bioluminescent Night
const GOLDEN_HOUR: SkyPalette = {
  zenith: { r: 74, g: 58, b: 122 },
  midSky: { r: 235, g: 118, b: 126 },
  horizon: { r: 255, g: 204, b: 128 },
  sunCore: { r: 255, g: 248, b: 214 },
  sunHalo: { r: 255, g: 162, b: 102 },
  cloudLight: { r: 255, g: 212, b: 168 },
  cloudShadow: { r: 176, g: 92, b: 132 },
  mountainFar: { r: 124, g: 68, b: 116 },
  mountainNear: { r: 78, g: 44, b: 92 },
  waterTop: { r: 214, g: 110, b: 122 },
  waterMid: { r: 58, g: 76, b: 128 },
  waterDeep: { r: 24, g: 34, b: 74 },
  waveCrest: { r: 255, g: 218, b: 132 },
  waveGlow: { r: 255, g: 168, b: 92 },
  foam: { r: 255, g: 246, b: 224 },
  starAlpha: 0.05,
  moonAlpha: 0.0,
  sunAlpha: 1.0,
  lighthouseBeam: 0.12,
  biolumAlpha: 0.06,
};

const TWILIGHT: SkyPalette = {
  zenith: { r: 26, g: 24, b: 76 },
  midSky: { r: 134, g: 58, b: 128 },
  horizon: { r: 245, g: 128, b: 140 },
  sunCore: { r: 255, g: 196, b: 146 },
  sunHalo: { r: 238, g: 96, b: 134 },
  cloudLight: { r: 236, g: 132, b: 158 },
  cloudShadow: { r: 74, g: 38, b: 96 },
  mountainFar: { r: 58, g: 34, b: 86 },
  mountainNear: { r: 34, g: 22, b: 64 },
  waterTop: { r: 118, g: 64, b: 122 },
  waterMid: { r: 28, g: 54, b: 108 },
  waterDeep: { r: 12, g: 22, b: 56 },
  waveCrest: { r: 130, g: 242, b: 255 },
  waveGlow: { r: 255, g: 134, b: 176 },
  foam: { r: 214, g: 246, b: 255 },
  starAlpha: 0.55,
  moonAlpha: 0.35,
  sunAlpha: 0.55,
  lighthouseBeam: 0.62,
  biolumAlpha: 0.45,
};

const BIOLUM_NIGHT: SkyPalette = {
  zenith: { r: 8, g: 12, b: 36 },
  midSky: { r: 18, g: 34, b: 82 },
  horizon: { r: 28, g: 82, b: 126 },
  sunCore: { r: 226, g: 248, b: 255 },
  sunHalo: { r: 72, g: 235, b: 255 },
  cloudLight: { r: 72, g: 138, b: 186 },
  cloudShadow: { r: 18, g: 28, b: 66 },
  mountainFar: { r: 16, g: 28, b: 62 },
  mountainNear: { r: 10, g: 18, b: 44 },
  waterTop: { r: 20, g: 66, b: 112 },
  waterMid: { r: 10, g: 38, b: 82 },
  waterDeep: { r: 4, g: 14, b: 38 },
  waveCrest: { r: 78, g: 252, b: 255 },
  waveGlow: { r: 42, g: 226, b: 255 },
  foam: { r: 178, g: 255, b: 255 },
  starAlpha: 1.0,
  moonAlpha: 1.0,
  sunAlpha: 0.0,
  lighthouseBeam: 1.0,
  biolumAlpha: 1.0,
};

export function samplePalette(progress: number): SkyPalette {
  const p = clamp(progress, 0, 1);
  if (p < 0.5) {
    const t = p * 2;
    return lerpPalette(GOLDEN_HOUR, TWILIGHT, t);
  }
  const t = (p - 0.5) * 2;
  return lerpPalette(TWILIGHT, BIOLUM_NIGHT, t);
}

function lerpPalette(a: SkyPalette, b: SkyPalette, t: number): SkyPalette {
  return {
    zenith: lerpRGB(a.zenith, b.zenith, t),
    midSky: lerpRGB(a.midSky, b.midSky, t),
    horizon: lerpRGB(a.horizon, b.horizon, t),
    sunCore: lerpRGB(a.sunCore, b.sunCore, t),
    sunHalo: lerpRGB(a.sunHalo, b.sunHalo, t),
    cloudLight: lerpRGB(a.cloudLight, b.cloudLight, t),
    cloudShadow: lerpRGB(a.cloudShadow, b.cloudShadow, t),
    mountainFar: lerpRGB(a.mountainFar, b.mountainFar, t),
    mountainNear: lerpRGB(a.mountainNear, b.mountainNear, t),
    waterTop: lerpRGB(a.waterTop, b.waterTop, t),
    waterMid: lerpRGB(a.waterMid, b.waterMid, t),
    waterDeep: lerpRGB(a.waterDeep, b.waterDeep, t),
    waveCrest: lerpRGB(a.waveCrest, b.waveCrest, t),
    waveGlow: lerpRGB(a.waveGlow, b.waveGlow, t),
    foam: lerpRGB(a.foam, b.foam, t),
    starAlpha: lerp(a.starAlpha, b.starAlpha, t),
    moonAlpha: lerp(a.moonAlpha, b.moonAlpha, t),
    sunAlpha: lerp(a.sunAlpha, b.sunAlpha, t),
    lighthouseBeam: lerp(a.lighthouseBeam, b.lighthouseBeam, t),
    biolumAlpha: lerp(a.biolumAlpha, b.biolumAlpha, t),
  };
}

/**
 * Evaluates the upward displacement (in pixels, positive = higher up on screen)
 * of the dynamic syllable-shaped ocean wave at a given beat position.
 */
export function evaluateWaveHeight(
  worldBeat: number,
  syllables: ParsedSyllable[],
  time: number,
  bigWavePx: number,
  smallWavePx: number
): number {
  // Subtle living ocean swell
  let h =
    Math.sin(worldBeat * 2.1 - time * 2.3) * 4.5 +
    Math.sin(worldBeat * 4.3 + time * 1.6) * 2.2;

  for (let i = 0; i < syllables.length; i++) {
    const s = syllables[i];
    const d = worldBeat - s.beatPos;
    if (Math.abs(d) > 1.35) continue;

    if (s.stressed) {
      // Tall majestic wave with a slightly steeper front face (left) and smooth back
      const sigma = d < 0 ? 0.36 : 0.44;
      const g = Math.exp(-(d * d) / (2 * sigma * sigma));
      const pulseBoost = 1 + s.glowPulse * 0.14;
      h += bigWavePx * g * pulseBoost;
    } else {
      // Gentle low ripple for unstressed syllables
      const sigma = 0.34;
      const g = Math.exp(-(d * d) / (2 * sigma * sigma));
      const pulseBoost = 1 + s.glowPulse * 0.18;
      h += smallWavePx * g * pulseBoost;
    }
  }

  return h;
}

/**
 * Computes the screen-space slope angle (radians) of the wave at `worldBeat`.
 */
export function evaluateWaveSlope(
  worldBeat: number,
  syllables: ParsedSyllable[],
  time: number,
  bigWavePx: number,
  smallWavePx: number,
  pixelsPerBeat: number
): number {
  const eps = 0.04;
  const h1 = evaluateWaveHeight(worldBeat - eps, syllables, time, bigWavePx, smallWavePx);
  const h2 = evaluateWaveHeight(worldBeat + eps, syllables, time, bigWavePx, smallWavePx);
  // Screen Y decreases as height increases, so dy = -(h2 - h1)
  const dy = -(h2 - h1);
  const dx = 2 * eps * pixelsPerBeat;
  return clamp(Math.atan2(dy, dx), -0.58, 0.58);
}
