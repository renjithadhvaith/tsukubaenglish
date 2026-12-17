/* 🪐 Planet Kizuna sky colours for the welcome gate.
   The sky follows the clock (morning, day, evening, night) and the app theme.
   Light theme stays pale so the dark gate text is always easy to read. */

export type SkyPart = 'morning' | 'day' | 'evening' | 'night';

export type SkyPalette = {
  part: SkyPart;
  top: string; // sky at the top of the screen
  bottom: string; // sky at the bottom (melts into the page paper)
  planetA: string; // gas giant cloud band colour 1
  planetB: string; // gas giant cloud band colour 2
  ring: string;
  glow: string; // aurora + planet rim glow
  star: string;
  stars: number; // 0..1 how visible the stars are
  strength: number; // 0..1 how strongly the planet shows over the sky
};

/** Which part of the day it is, from a local clock hour (0–23). */
export function skyPart(hour: number): SkyPart {
  const h = ((Math.floor(hour) % 24) + 24) % 24;
  if (h >= 5 && h < 10) return 'morning';
  if (h >= 10 && h < 16) return 'day';
  if (h >= 16 && h < 19) return 'evening';
  return 'night';
}

const LIGHT: Record<SkyPart, Omit<SkyPalette, 'part'>> = {
  morning: { top: '#FCE3D4', bottom: '#EEF4FF', planetA: '#F3B184', planetB: '#FBE6CC', ring: '#E9BE98', glow: '#FFC9AE', star: '#F2A57E', stars: 0.25, strength: 0.52 },
  day: { top: '#D6E4FF', bottom: '#EEF4FF', planetA: '#8EA6F2', planetB: '#E0E6FF', ring: '#AFBCF0', glow: '#A3E6D9', star: '#8EA6F2', stars: 0.2, strength: 0.5 },
  evening: { top: '#E6D6FF', bottom: '#FDEDE3', planetA: '#BE96EE', planetB: '#FFD4BD', ring: '#E3A9CB', glow: '#F6B3D2', star: '#B48AE6', stars: 0.3, strength: 0.52 },
  night: { top: '#D6DAF6', bottom: '#EEF1FF', planetA: '#8990DE', planetB: '#D1D5FA', ring: '#B2B3EC', glow: '#A9E9F1', star: '#7D86D8', stars: 0.45, strength: 0.5 },
};

const DARK: Record<SkyPart, Omit<SkyPalette, 'part'>> = {
  morning: { top: '#1C1838', bottom: '#0C1330', planetA: '#C07A5C', planetB: '#F2C59A', ring: '#B88A70', glow: '#FF9F7A', star: '#FFE9D6', stars: 0.55, strength: 0.85 },
  day: { top: '#10204A', bottom: '#0C1330', planetA: '#4D67D0', planetB: '#AEBEFF', ring: '#8395E6', glow: '#4FE0C8', star: '#E8EEFF', stars: 0.6, strength: 0.85 },
  evening: { top: '#221640', bottom: '#0C1330', planetA: '#8A5BC8', planetB: '#F1A98C', ring: '#C784AE', glow: '#F27DB4', star: '#FFE6F3', stars: 0.75, strength: 0.88 },
  night: { top: '#060A22', bottom: '#0C1330', planetA: '#4757BF', planetB: '#A5B2FF', ring: '#8796E4', glow: '#3CE0C8', star: '#FFFFFF', stars: 1, strength: 0.9 },
};

export function skyPalette(hour: number, dark: boolean): SkyPalette {
  const part = skyPart(hour);
  return { part, ...(dark ? DARK : LIGHT)[part] };
}

/** Same rule as WelcomeGate.css / arcade.css: dark unless the app forces light. */
export function isDarkTheme(): boolean {
  try {
    const t = document.documentElement.getAttribute('data-theme');
    if (t === 'dark') return true;
    if (t === 'light') return false;
    return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

/** '#RRGGBB' → [r,g,b] in 0..1 for shader uniforms. */
export function hexToRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  if (!m) return [0, 0, 0];
  return [parseInt(m[1]!, 16) / 255, parseInt(m[2]!, 16) / 255, parseInt(m[3]!, 16) / 255];
}

/* ❄️🌸✨🍁 Seasons on Planet Kizuna (Japan school year feel), from the month 1–12. */
export type Season = 'snow' | 'sakura' | 'fireflies' | 'leaves';

export function seasonOf(month: number): Season {
  const m = ((Math.floor(month) - 1) % 12 + 12) % 12 + 1;
  if (m === 12 || m <= 2) return 'snow';
  if (m <= 4) return 'sakura';
  if (m <= 8) return 'fireflies';
  return 'leaves';
}

export const SEASON_CODE: Record<Season, number> = { snow: 1, sakura: 2, fireflies: 3, leaves: 4 };

const SEASON_LIGHT: Record<Season, string> = { snow: '#FFFFFF', sakura: '#F4A9C6', fireflies: '#E8B92E', leaves: '#E5823A' };
const SEASON_DARK: Record<Season, string> = { snow: '#E9F1FF', sakura: '#F7A9CA', fireflies: '#D8FF7A', leaves: '#E5823A' };

export function seasonColor(s: Season, dark: boolean): string {
  return (dark ? SEASON_DARK : SEASON_LIGHT)[s];
}
