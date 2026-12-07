export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface SkySample {
  zenith: RGB;
  mid: RGB;
  horizon: RGB;
  waterTop: RGB;
  waterMid: RGB;
  waterBottom: RGB;
  cloudTint: number;
  cloudRimAlpha: number;
  mountainTint: number;
  shrineTint: number;
  mistTint: number;
  mistAlpha: number;
  starAlpha: number;
  moonAlpha: number;
  ambientFireflyFactor: number;
  gradeTint: number;
  gradeAlpha: number;
}

interface SkyKeyframe {
  t: number;
  zenith: RGB;
  mid: RGB;
  horizon: RGB;
  waterTop: RGB;
  waterMid: RGB;
  waterBottom: RGB;
  cloud: RGB;
  cloudRimAlpha: number;
  mountain: RGB;
  shrine: RGB;
  mist: RGB;
  mistAlpha: number;
  starAlpha: number;
  moonAlpha: number;
  ambientFireflyFactor: number;
  grade: RGB;
  gradeAlpha: number;
}

const KEYFRAMES: readonly SkyKeyframe[] = [
  // 0.0: Late Sunset (warm orange-pink horizon, lavender-purple clouds)
  {
    t: 0.0,
    zenith: { r: 44, g: 32, b: 82 },
    mid: { r: 122, g: 64, b: 112 },
    horizon: { r: 244, g: 142, b: 102 },
    waterTop: { r: 214, g: 124, b: 106 },
    waterMid: { r: 94, g: 62, b: 104 },
    waterBottom: { r: 34, g: 28, b: 64 },
    cloud: { r: 238, g: 158, b: 148 },
    cloudRimAlpha: 0.55,
    mountain: { r: 116, g: 82, b: 126 },
    shrine: { r: 214, g: 170, b: 154 },
    mist: { r: 232, g: 164, b: 156 },
    mistAlpha: 0.34,
    starAlpha: 0.14,
    moonAlpha: 0.72,
    ambientFireflyFactor: 0.35,
    grade: { r: 255, g: 162, b: 112 },
    gradeAlpha: 0.08,
  },
  // 0.45: Blue Twilight / Magic Hour
  {
    t: 0.45,
    zenith: { r: 16, g: 28, b: 70 },
    mid: { r: 36, g: 64, b: 122 },
    horizon: { r: 106, g: 114, b: 168 },
    waterTop: { r: 86, g: 112, b: 160 },
    waterMid: { r: 32, g: 56, b: 102 },
    waterBottom: { r: 14, g: 26, b: 56 },
    cloud: { r: 138, g: 152, b: 196 },
    cloudRimAlpha: 0.68,
    mountain: { r: 68, g: 88, b: 136 },
    shrine: { r: 154, g: 176, b: 206 },
    mist: { r: 132, g: 162, b: 208 },
    mistAlpha: 0.28,
    starAlpha: 0.62,
    moonAlpha: 0.92,
    ambientFireflyFactor: 0.68,
    grade: { r: 96, g: 142, b: 224 },
    gradeAlpha: 0.07,
  },
  // 1.0: Deep Starry Night
  {
    t: 1.0,
    zenith: { r: 6, g: 12, b: 30 },
    mid: { r: 13, g: 29, b: 64 },
    horizon: { r: 29, g: 58, b: 98 },
    waterTop: { r: 30, g: 64, b: 106 },
    waterMid: { r: 14, g: 34, b: 68 },
    waterBottom: { r: 7, g: 16, b: 38 },
    cloud: { r: 72, g: 98, b: 138 },
    cloudRimAlpha: 0.85,
    mountain: { r: 42, g: 60, b: 98 },
    shrine: { r: 118, g: 144, b: 178 },
    mist: { r: 96, g: 136, b: 184 },
    mistAlpha: 0.24,
    starAlpha: 1.0,
    moonAlpha: 1.0,
    ambientFireflyFactor: 1.0,
    grade: { r: 48, g: 86, b: 164 },
    gradeAlpha: 0.06,
  },
];

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRgb(a: RGB, b: RGB, t: number, out: RGB): void {
  out.r = Math.round(a.r + (b.r - a.r) * t);
  out.g = Math.round(a.g + (b.g - a.g) * t);
  out.b = Math.round(a.b + (b.b - a.b) * t);
}

function rgbToHexInt(r: number, g: number, b: number): number {
  return ((r & 0xff) << 16) | ((g & 0xff) << 8) | (b & 0xff);
}

function lerpHex(a: RGB, b: RGB, t: number): number {
  const r = Math.round(a.r + (b.r - a.r) * t);
  const g = Math.round(a.g + (b.g - a.g) * t);
  const bl = Math.round(a.b + (b.b - a.b) * t);
  return rgbToHexInt(r, g, bl);
}

export function createSkySample(): SkySample {
  return {
    zenith: { r: 0, g: 0, b: 0 },
    mid: { r: 0, g: 0, b: 0 },
    horizon: { r: 0, g: 0, b: 0 },
    waterTop: { r: 0, g: 0, b: 0 },
    waterMid: { r: 0, g: 0, b: 0 },
    waterBottom: { r: 0, g: 0, b: 0 },
    cloudTint: 0xffffff,
    cloudRimAlpha: 0.6,
    mountainTint: 0xffffff,
    shrineTint: 0xffffff,
    mistTint: 0xffffff,
    mistAlpha: 0.25,
    starAlpha: 0.5,
    moonAlpha: 0.9,
    ambientFireflyFactor: 0.5,
    gradeTint: 0xffffff,
    gradeAlpha: 0.06,
  };
}

export function sampleSkyPalette(progress: number, out: SkySample): void {
  const p = progress <= 0 ? 0 : progress >= 1 ? 1 : progress;
  let k0 = KEYFRAMES[0];
  let k1 = KEYFRAMES[1];
  let localT = 0;

  if (p <= KEYFRAMES[1].t) {
    k0 = KEYFRAMES[0];
    k1 = KEYFRAMES[1];
    localT = p / KEYFRAMES[1].t;
  } else {
    k0 = KEYFRAMES[1];
    k1 = KEYFRAMES[2];
    localT = (p - KEYFRAMES[1].t) / (1 - KEYFRAMES[1].t);
  }

  // Smoothstep for painterly transitions
  const s = localT * localT * (3 - 2 * localT);

  lerpRgb(k0.zenith, k1.zenith, s, out.zenith);
  lerpRgb(k0.mid, k1.mid, s, out.mid);
  lerpRgb(k0.horizon, k1.horizon, s, out.horizon);
  lerpRgb(k0.waterTop, k1.waterTop, s, out.waterTop);
  lerpRgb(k0.waterMid, k1.waterMid, s, out.waterMid);
  lerpRgb(k0.waterBottom, k1.waterBottom, s, out.waterBottom);

  out.cloudTint = lerpHex(k0.cloud, k1.cloud, s);
  out.cloudRimAlpha = lerpNum(k0.cloudRimAlpha, k1.cloudRimAlpha, s);
  out.mountainTint = lerpHex(k0.mountain, k1.mountain, s);
  out.shrineTint = lerpHex(k0.shrine, k1.shrine, s);
  out.mistTint = lerpHex(k0.mist, k1.mist, s);
  out.mistAlpha = lerpNum(k0.mistAlpha, k1.mistAlpha, s);
  out.starAlpha = lerpNum(k0.starAlpha, k1.starAlpha, s);
  out.moonAlpha = lerpNum(k0.moonAlpha, k1.moonAlpha, s);
  out.ambientFireflyFactor = lerpNum(k0.ambientFireflyFactor, k1.ambientFireflyFactor, s);
  out.gradeTint = lerpHex(k0.grade, k1.grade, s);
  out.gradeAlpha = lerpNum(k0.gradeAlpha, k1.gradeAlpha, s);
}

export function rgbCss(c: RGB, alpha = 1): string {
  if (alpha >= 0.999) {
    return `rgb(${c.r},${c.g},${c.b})`;
  }
  return `rgba(${c.r},${c.g},${c.b},${alpha.toFixed(3)})`;
}
